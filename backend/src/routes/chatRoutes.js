import express from 'express';
import { db } from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';
import { retrieveRelevantContext } from '../services/retrieval.js';
import { generateRAGAnswer } from '../services/llm.js';

const router = express.Router();

// GET /api/chat/conversations - List user's conversations
router.get('/conversations', authenticateToken, (req, res) => {
  try {
    const conversations = db.getConversationsByUserId(req.user.id);
    return res.json({
      success: true,
      count: conversations.length,
      conversations
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to fetch conversations.' });
  }
});

// POST /api/chat/conversations - Create a new conversation
router.post('/conversations', authenticateToken, (req, res) => {
  try {
    const { title = 'New Conversation' } = req.body;
    const conversation = db.createConversation(req.user.id, title);
    return res.status(201).json({
      success: true,
      conversation
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to create conversation.' });
  }
});

// GET /api/chat/conversations/:id - Get conversation details and all messages
router.get('/conversations/:id', authenticateToken, (req, res) => {
  try {
    const conversation = db.findConversationById(req.params.id, req.user.id);
    if (!conversation) {
      return res.status(404).json({ success: false, error: 'Conversation not found.' });
    }

    const messages = db.getMessagesByConversationId(req.params.id);
    return res.json({
      success: true,
      conversation,
      messages
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to retrieve conversation messages.' });
  }
});

// DELETE /api/chat/conversations/:id - Delete a conversation
router.delete('/conversations/:id', authenticateToken, (req, res) => {
  try {
    const success = db.deleteConversation(req.params.id, req.user.id);
    if (!success) {
      return res.status(404).json({ success: false, error: 'Conversation not found.' });
    }
    return res.json({ success: true, message: 'Conversation deleted.' });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to delete conversation.' });
  }
});

// POST /api/chat/message - RAG Question & Answer Pipeline
router.post('/message', authenticateToken, async (req, res) => {
  try {
    const { message, conversationId, documentId } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, error: 'Message content is required.' });
    }

    // 1. Resolve or create conversation
    let convId = conversationId;
    if (!convId) {
      // Auto-title conversation using first 5 words of user prompt
      const autoTitle = message.trim().split(/\s+/).slice(0, 5).join(' ') || 'New Chat';
      const newConv = db.createConversation(req.user.id, autoTitle);
      convId = newConv.id;
    } else {
      const conv = db.findConversationById(convId, req.user.id);
      if (!conv) {
        return res.status(404).json({ success: false, error: 'Conversation not found.' });
      }
    }

    // 2. Persist User Message
    const userMessage = db.createMessage({
      conversationId: convId,
      role: 'user',
      content: message.trim()
    });

    // 3. Fetch recent conversation history for multi-turn context
    const pastMessages = db.getMessagesByConversationId(convId);
    // Exclude the current message from history for prompt clarity
    const history = pastMessages.slice(0, -1);

    console.log(`[RAG Query] User ${req.user.email} asked: "${message.trim()}"`);

    // 4. Retrieve top-k relevant chunks from Vector DB
    const retrieval = await retrieveRelevantContext(message.trim(), {
      documentId
    });

    console.log(`[RAG Retrieval] Found ${retrieval.matchedCount} matching chunks with best score: ${(retrieval.bestScore * 100).toFixed(1)}%`);

    // 5. Generate Grounded Answer using LLM with Sources & Unknown Handling
    const ragResult = await generateRAGAnswer({
      query: message.trim(),
      contextText: retrieval.contextText,
      sources: retrieval.sources,
      conversationHistory: history
    });

    // 6. Persist Assistant Message with Source Metadata
    const assistantMessage = db.createMessage({
      conversationId: convId,
      role: 'assistant',
      content: ragResult.answer,
      sources: ragResult.sources || []
    });

    return res.json({
      success: true,
      conversationId: convId,
      userMessage,
      assistantMessage,
      sources: ragResult.sources || [],
      isUnknown: ragResult.isUnknown || false,
      retrievalScore: retrieval.bestScore
    });
  } catch (err) {
    console.error('[Chat Pipeline Error]:', err);
    return res.status(500).json({
      success: false,
      error: 'An error occurred while generating response: ' + err.message
    });
  }
});

export default router;
