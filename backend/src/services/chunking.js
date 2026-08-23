import { config } from '../config/env.js';

/**
 * Approximate token count helper (~4 chars = 1 token)
 */
export function estimateTokens(text) {
  if (!text) return 0;
  return Math.ceil(text.trim().length / 4);
}

/**
 * Splits document text into chunks with specified token target and overlap
 * @param {string} text - Clean document text
 * @param {string} documentId - ID of parent document
 * @param {object} options - Chunking options (chunkSize, overlap)
 * @returns {Array<object>} Array of chunk objects with text, index, pageNumber, tokenCount
 */
export function splitIntoChunks(text, documentId, options = {}) {
  const targetTokenSize = options.chunkSize || config.chunkSize || 600; // 500-800 tokens
  const targetOverlapTokens = options.chunkOverlap || config.chunkOverlap || 90; // ~15% overlap
  
  const targetCharSize = targetTokenSize * 4;
  const targetOverlapChars = targetOverlapTokens * 4;

  if (!text || text.trim().length === 0) {
    return [];
  }

  // Split into natural paragraphs first
  const paragraphs = text.split(/\n\s*\n/);
  const chunks = [];
  let currentChunkText = '';
  let currentEstimatedTokens = 0;
  let chunkIndex = 0;
  let estimatedPage = 1;

  for (let i = 0; i < paragraphs.length; i++) {
    const para = paragraphs[i].trim();
    if (!para) continue;

    const paraTokens = estimateTokens(para);

    // If a single paragraph is larger than target size, split by sentences
    if (paraTokens > targetTokenSize) {
      // Flush existing accumulated chunk first
      if (currentChunkText.trim()) {
        chunks.push({
          documentId,
          chunkIndex: chunkIndex++,
          text: currentChunkText.trim(),
          tokenCount: currentEstimatedTokens,
          pageNumber: estimatedPage
        });
        
        // Take overlap from end of current chunk
        const overlapText = getOverlapSnippet(currentChunkText, targetOverlapChars);
        currentChunkText = overlapText;
        currentEstimatedTokens = estimateTokens(currentChunkText);
      }

      // Break long paragraph by sentences
      const sentences = para.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || [para];
      for (const sentence of sentences) {
        const sentTokens = estimateTokens(sentence);
        if (currentEstimatedTokens + sentTokens > targetTokenSize && currentChunkText.trim()) {
          chunks.push({
            documentId,
            chunkIndex: chunkIndex++,
            text: currentChunkText.trim(),
            tokenCount: currentEstimatedTokens,
            pageNumber: estimatedPage
          });
          currentChunkText = getOverlapSnippet(currentChunkText, targetOverlapChars) + ' ' + sentence;
          currentEstimatedTokens = estimateTokens(currentChunkText);
        } else {
          currentChunkText = currentChunkText ? `${currentChunkText} ${sentence}` : sentence;
          currentEstimatedTokens += sentTokens;
        }
      }
    } else {
      // Standard paragraph handling
      if (currentEstimatedTokens + paraTokens > targetTokenSize && currentChunkText.trim()) {
        chunks.push({
          documentId,
          chunkIndex: chunkIndex++,
          text: currentChunkText.trim(),
          tokenCount: currentEstimatedTokens,
          pageNumber: estimatedPage
        });

        // Compute page heuristic: ~3000 chars per page
        estimatedPage = Math.max(1, Math.floor((chunks.length * targetCharSize) / 3000) + 1);

        const overlapText = getOverlapSnippet(currentChunkText, targetOverlapChars);
        currentChunkText = overlapText ? `${overlapText}\n\n${para}` : para;
        currentEstimatedTokens = estimateTokens(currentChunkText);
      } else {
        currentChunkText = currentChunkText ? `${currentChunkText}\n\n${para}` : para;
        currentEstimatedTokens += paraTokens;
      }
    }
  }

  // Push final remaining chunk
  if (currentChunkText.trim()) {
    chunks.push({
      documentId,
      chunkIndex: chunkIndex++,
      text: currentChunkText.trim(),
      tokenCount: estimateTokens(currentChunkText),
      pageNumber: estimatedPage
    });
  }

  return chunks;
}

function getOverlapSnippet(text, charCount) {
  if (!text || text.length <= charCount) return '';
  const slice = text.slice(-charCount);
  // Break at a word boundary if possible
  const spaceIdx = slice.indexOf(' ');
  return spaceIdx !== -1 ? slice.slice(spaceIdx + 1) : slice;
}
