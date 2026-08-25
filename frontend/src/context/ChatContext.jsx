import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [currentConversationId, setCurrentConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [selectedDocFilter, setSelectedDocFilter] = useState('');
  const [loadingMessage, setLoadingMessage] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [error, setError] = useState(null);

  // Load conversations list
  const loadConversations = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.getConversations();
      if (res.success) {
        setConversations(res.conversations || []);
      }
    } catch (err) {
      console.error('Failed to load conversations:', err);
    }
  }, [isAuthenticated]);

  // Load available documents for filtering
  const loadDocuments = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.getDocuments();
      if (res.success) {
        setDocuments(res.documents.filter(d => d.status === 'ready') || []);
      }
    } catch (err) {
      console.error('Failed to load documents:', err);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      loadConversations();
      loadDocuments();
    } else {
      setConversations([]);
      setCurrentConversationId(null);
      setMessages([]);
      setDocuments([]);
    }
  }, [isAuthenticated, loadConversations, loadDocuments]);

  // Select a specific conversation and fetch messages
  const selectConversation = async (convId) => {
    setCurrentConversationId(convId);
    setLoadingHistory(true);
    setError(null);
    try {
      const res = await api.getConversationMessages(convId);
      if (res.success) {
        setMessages(res.messages || []);
      }
    } catch (err) {
      setError('Failed to load conversation messages.');
    } finally {
      setLoadingHistory(false);
    }
  };

  // Start a fresh new chat
  const startNewChat = () => {
    setCurrentConversationId(null);
    setMessages([]);
    setError(null);
  };

  // Delete conversation
  const deleteConversation = async (convId, e) => {
    if (e) e.stopPropagation();
    try {
      await api.deleteConversation(convId);
      setConversations(prev => prev.filter(c => c.id !== convId));
      if (currentConversationId === convId) {
        startNewChat();
      }
    } catch (err) {
      console.error('Failed to delete conversation:', err);
    }
  };

  // Send message through RAG Pipeline
  const sendMessage = async (text) => {
    if (!text || !text.trim() || loadingMessage) return;

    const trimmed = text.trim();
    setError(null);
    setLoadingMessage(true);

    // Optimistically add user message to UI
    const tempUserMsg = {
      id: 'temp-' + Date.now(),
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString()
    };
    setMessages(prev => [...prev, tempUserMsg]);

    try {
      const res = await api.sendMessage(
        trimmed,
        currentConversationId,
        selectedDocFilter || undefined
      );

      if (res.success) {
        // If this was a new conversation, set active conversation ID & update list
        if (!currentConversationId && res.conversationId) {
          setCurrentConversationId(res.conversationId);
          loadConversations();
        }

        // Replace/Append with official messages
        setMessages(prev => {
          const filtered = prev.filter(m => m.id !== tempUserMsg.id);
          return [
            ...filtered,
            res.userMessage,
            {
              ...res.assistantMessage,
              sources: res.sources || [],
              isUnknown: res.isUnknown || false,
              retrievalScore: res.retrievalScore
            }
          ];
        });
      }
    } catch (err) {
      console.error('Error sending message:', err);
      setError(err.message || 'Failed to get answer from AI campus assistant.');
      // Append an error message bubble
      setMessages(prev => [
        ...prev,
        {
          id: 'err-' + Date.now(),
          role: 'assistant',
          content: '⚠️ An error occurred while retrieving information from the college documents. Please ensure the server is connected.',
          isError: true,
          createdAt: new Date().toISOString()
        }
      ]);
    } finally {
      setLoadingMessage(false);
    }
  };

  return (
    <ChatContext.Provider
      value={{
        conversations,
        currentConversationId,
        messages,
        documents,
        selectedDocFilter,
        setSelectedDocFilter,
        loadingMessage,
        loadingHistory,
        error,
        selectConversation,
        startNewChat,
        deleteConversation,
        sendMessage,
        refreshDocuments: loadDocuments,
        refreshConversations: loadConversations
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export const useChat = () => useContext(ChatContext);
