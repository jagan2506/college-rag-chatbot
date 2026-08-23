import { db } from '../config/db.js';
import { config } from '../config/env.js';

/**
 * Calculates Cosine Similarity between two numeric vectors:
 * cos(theta) = (A . B) / (||A|| * ||B||)
 */
export function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length === 0 || vecB.length === 0) {
    return 0;
  }

  const length = Math.min(vecA.length, vecB.length);
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  if (normA === 0 || normB === 0) return 0;

  const similarity = dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  return Math.max(0, Math.min(1, similarity)); // Clamp between 0 and 1
}

export class VectorDatabase {
  /**
   * Search for top-K most similar chunks to query embedding
   * @param {Array<number>} queryEmbedding - Vector of the user question
   * @param {object} options - topK, threshold, filterDocumentId
   */
  async search(queryEmbedding, options = {}) {
    const topK = options.topK || config.topKRetrieval || 4;
    const threshold = options.threshold ?? config.similarityThreshold ?? 0.35;
    const filterDocId = options.documentId;

    const allChunks = db.getAllChunks();
    const documentsMap = new Map();
    db.getAllDocuments().forEach(d => documentsMap.set(d.id, d));

    const scoredChunks = [];

    for (const chunk of allChunks) {
      if (filterDocId && chunk.documentId !== filterDocId) continue;
      
      const doc = documentsMap.get(chunk.documentId);
      // Skip chunks if parent doc is deleted or not ready
      if (!doc || doc.status !== 'ready') continue;

      if (!chunk.embedding || chunk.embedding.length === 0) continue;

      const score = cosineSimilarity(queryEmbedding, chunk.embedding);

      scoredChunks.push({
        id: chunk.id,
        documentId: chunk.documentId,
        documentTitle: doc.title || doc.filename,
        filename: doc.filename,
        chunkIndex: chunk.chunkIndex,
        pageNumber: chunk.pageNumber || 1,
        text: chunk.text,
        score: parseFloat(score.toFixed(4))
      });
    }

    // Sort descending by similarity score
    scoredChunks.sort((a, b) => b.score - a.score);

    // Filter by threshold
    const filteredChunks = scoredChunks.filter(c => c.score >= threshold);

    // Return top-k results
    const topResults = filteredChunks.slice(0, topK);

    return {
      results: topResults,
      totalCandidates: scoredChunks.length,
      matchedCount: filteredChunks.length,
      bestScore: scoredChunks[0]?.score || 0
    };
  }

  /**
   * Delete all vectors for a specific document
   */
  deleteDocumentVectors(documentId) {
    db.deleteChunksByDocumentId(documentId);
  }
}

export const vectorDb = new VectorDatabase();
