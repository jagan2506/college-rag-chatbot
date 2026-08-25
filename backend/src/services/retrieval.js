import { generateEmbedding } from './embeddings.js';
import { vectorDb } from './vectorDb.js';
import { config } from '../config/env.js';

export async function retrieveRelevantContext(query, options = {}) {
  // 1. Generate query embedding
  const queryVector = await generateEmbedding(query);

  // 2. Perform vector similarity search
  const searchResult = await vectorDb.search(queryVector, {
    topK: options.topK || config.topKRetrieval,
    threshold: options.threshold ?? config.similarityThreshold,
    documentId: options.documentId
  });

  const { results, bestScore, matchedCount } = searchResult;

  // 3. Assemble structured context string for LLM
  if (!results || results.length === 0) {
    return {
      hasRelevantContext: false,
      contextText: '',
      sources: [],
      bestScore,
      matchedCount: 0
    };
  }

  const contextSegments = results.map((item, index) => {
    return `--- DOCUMENT SOURCE [${index + 1}] ---
Title: ${item.documentTitle}
File: ${item.filename}
Page/Section: Page ${item.pageNumber} (Chunk #${item.chunkIndex + 1})
Relevance Score: ${(item.score * 100).toFixed(1)}%

Content:
${item.text}
`;
  });

  const contextText = contextSegments.join('\n\n');

  const sources = results.map((item, idx) => ({
    sourceId: idx + 1,
    documentId: item.documentId,
    documentTitle: item.documentTitle,
    filename: item.filename,
    pageNumber: item.pageNumber,
    chunkIndex: item.chunkIndex,
    relevanceScore: item.score,
    snippet: item.text.slice(0, 280) + (item.text.length > 280 ? '...' : '')
  }));

  return {
    hasRelevantContext: true,
    contextText,
    sources,
    bestScore,
    matchedCount
  };
}
