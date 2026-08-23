import { config } from '../config/env.js';

const SYSTEM_PROMPT = `You are the official AI Campus Assistant for Apex Institute of Technology. Your job is to answer student questions accurately, politely, and strictly based ONLY on the provided college document excerpts.

CRITICAL GUIDELINES:
1. Grounding: Answer ONLY using facts directly stated in the "RETRIEVED COLLEGE DOCUMENTS" section below. Do NOT hallucinate, assume, or use external knowledge not present in the documents.
2. Source Citations: When referencing information, cite the corresponding document source using [Source 1], [Source 2], or [Document Title, Page X] format inline in your answer.
3. Unknown Handling: If the retrieved documents do not contain sufficient information to answer the user question (or if the question is out of scope for the college documents), respond with:
"I don't have that information in the uploaded college documents. Please contact the college administration office or academic advisor for official clarification."
Do NOT attempt to guess or answer with generic knowledge when the context is missing or irrelevant.
4. Tone: Helpful, professional, and clear. Format using structured markdown, bullet points, and bold text for readability.`;

/**
 * Builds prompt and generates answer using OpenAI / Gemini / Contextual Synthesizer
 */
export async function generateRAGAnswer({ query, contextText, sources, conversationHistory = [] }) {
  // If no relevant context or sources below threshold, return unknown response
  if (!contextText || !sources || sources.length === 0) {
    return {
      answer: "I don't have that information in the uploaded college documents. Please contact the college administration office or academic advisor for official clarification.",
      sources: [],
      isUnknown: true
    };
  }

  // Format past turns (limit to last 6 messages)
  const historyText = conversationHistory.slice(-6).map(msg => {
    return `${msg.role === 'user' ? 'Student' : 'Assistant'}: ${msg.content}`;
  }).join('\n');

  const userPrompt = `RETRIEVED COLLEGE DOCUMENTS:
${contextText}

${historyText ? `PREVIOUS CONVERSATION CONTEXT:\n${historyText}\n\n` : ''}
STUDENT QUESTION:
${query}

Please provide a clear, well-structured answer citing the specific document sources [Source X]. If the answer cannot be found in the retrieved documents above, reply strictly with the unknown information notice.`;

  const apiKey = config.llmApiKey;

  // 1. Try Google Gemini API
  if (apiKey && (!apiKey.startsWith('sk-') || config.llmProvider === 'gemini')) {
    try {
      const model = config.llmModel || 'gemini-1.5-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: `${SYSTEM_PROMPT}\n\n${userPrompt}` }] }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 1000 }
        })
      });

      if (response.ok) {
        const data = await response.json();
        const generatedText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (generatedText) {
          const isUnknown = generatedText.toLowerCase().includes("don't have that information") ||
                            generatedText.toLowerCase().includes("not mentioned in the provided") ||
                            generatedText.toLowerCase().includes("not mentioned in the uploaded");
          return {
            answer: generatedText.trim(),
            sources: isUnknown ? [] : sources,
            isUnknown
          };
        }
      }
    } catch (err) {
      console.warn('[LLM] Gemini API call failed:', err.message);
    }
  }

  // 2. Try OpenAI API
  if (apiKey && (apiKey.startsWith('sk-') || config.llmProvider === 'openai')) {
    try {
      const messages = [
        { role: 'system', content: SYSTEM_PROMPT },
        ...conversationHistory.slice(-6).map(m => ({ role: m.role, content: m.content })),
        { role: 'user', content: `RETRIEVED COLLEGE DOCUMENTS:\n${contextText}\n\nSTUDENT QUESTION:\n${query}` }
      ];

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: config.llmModel || 'gpt-4o-mini',
          messages,
          temperature: 0.1,
          max_tokens: 1000
        })
      });

      if (response.ok) {
        const data = await response.json();
        const generatedText = data?.choices?.[0]?.message?.content;
        if (generatedText) {
          const isUnknown = generatedText.toLowerCase().includes("don't have that information") ||
                            generatedText.toLowerCase().includes("not mentioned in the provided") ||
                            generatedText.toLowerCase().includes("not mentioned in the uploaded");
          return {
            answer: generatedText.trim(),
            sources: isUnknown ? [] : sources,
            isUnknown
          };
        }
      }
    } catch (err) {
      console.warn('[LLM] OpenAI API call failed:', err.message);
    }
  }

  // 3. High-Quality Fallback Answer Synthesizer
  return synthesizeAnswerFromContext(query, sources);
}

/**
 * Built-in context synthesizer that extracts direct answers and enforces strict relevance
 */
function synthesizeAnswerFromContext(query, sources) {
  // Stop words to ignore during direct content verification
  const stopWords = new Set(['what', 'is', 'the', 'for', 'and', 'with', 'how', 'when', 'where', 'why', 'are', 'can', 'you', 'tell', 'about', 'this', 'that', 'from', 'have', 'does', 'which']);
  const queryTerms = query.toLowerCase().split(/[^a-z0-9]+/i).filter(w => w.length > 2 && !stopWords.has(w));

  if (queryTerms.length === 0 || !sources || sources.length === 0) {
    return {
      answer: "I don't have that information in the uploaded college documents. Please contact the college administration office or academic advisor for official clarification.",
      sources: [],
      isUnknown: true
    };
  }

  const matchingSentences = [];
  let totalDistinctMatches = 0;

  for (const source of sources) {
    const text = source.snippet || '';
    const sentences = text.split(/(?<=[.!?])\s+|\n+/).filter(s => s.trim().length > 15);
    
    for (const sent of sentences) {
      const lowerSent = sent.toLowerCase();
      const matched = queryTerms.filter(term => lowerSent.includes(term));
      if (matched.length > 0) {
        totalDistinctMatches += matched.length;
        matchingSentences.push({
          sentence: sent.trim(),
          source: source,
          matchedCount: matched.length,
          matchedTerms: matched
        });
      }
    }
  }

  // If none of the key query terms appear in the documents, safely trigger the unknown fallback
  if (matchingSentences.length === 0 || totalDistinctMatches < 1) {
    return {
      answer: "I don't have that information in the uploaded college documents. Please contact the college administration office or academic advisor for official clarification.",
      sources: [],
      isUnknown: true
    };
  }

  matchingSentences.sort((a, b) => b.matchedCount - a.matchedCount);
  const topSentences = matchingSentences.slice(0, 4);

  const answerLines = [
    `Based on the uploaded **${topSentences[0].source.documentTitle}**:\n`,
    ...topSentences.map(item => `• ${item.sentence} *[Source: ${item.source.documentTitle}, Page ${item.source.pageNumber}]*`),
    `\n\n*(For official policies, please refer to the cited sections above or verify with the registrar).*`
  ];

  return {
    answer: answerLines.join('\n'),
    sources: sources.slice(0, 3),
    isUnknown: false
  };
}
