import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import { Plus, MessageSquare, Trash2, GraduationCap, ShieldCheck, Sparkles, BookOpen } from 'lucide-react';

export function ConversationSidebar({ isOpen, onClose }) {
  const { user, isAdmin } = useAuth();
  const {
    conversations,
    currentConversationId,
    selectConversation,
    startNewChat,
    deleteConversation
  } = useChat();

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      {/* Header */}
      <div className="sidebar-header">
        <div className="brand">
          <div className="brand-icon">
            <GraduationCap size={22} />
          </div>
          <div className="brand-info">
            <h1>Apex AI</h1>
            <span>Campus RAG Bot</span>
          </div>
        </div>
      </div>

      {/* New Chat Button */}
      <button
        className="btn-new-chat"
        onClick={() => {
          startNewChat();
          if (window.innerWidth < 768 && onClose) onClose();
        }}
      >
        <Plus size={18} />
        <span>New Conversation</span>
      </button>

      {/* Conversations List */}
      <div className="conversations-list">
        <div style={{
          padding: '8px 6px 4px',
          fontSize: '0.72rem',
          fontWeight: '700',
          textTransform: 'uppercase',
          color: '#64748b',
          letterSpacing: '0.06em'
        }}>
          Recent Conversations
        </div>

        {conversations.length === 0 ? (
          <div style={{
            padding: '24px 12px',
            textAlign: 'center',
            color: '#64748b',
            fontSize: '0.82rem',
            lineHeight: '1.4'
          }}>
            <BookOpen size={24} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
            <p>No past chats yet.</p>
            <p style={{ fontSize: '0.74rem', marginTop: '4px' }}>Ask any college question to start!</p>
          </div>
        ) : (
          conversations.map((conv) => {
            const isActive = currentConversationId === conv.id;
            return (
              <div
                key={conv.id}
                className={`conversation-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  selectConversation(conv.id);
                  if (window.innerWidth < 768 && onClose) onClose();
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden', flex: 1 }}>
                  <MessageSquare size={15} style={{ flexShrink: 0, opacity: isActive ? 1 : 0.6 }} />
                  <span className="conv-title" title={conv.title}>
                    {conv.title || 'Untitled Conversation'}
                  </span>
                </div>
                <button
                  className="btn-delete-conv"
                  title="Delete Conversation"
                  onClick={(e) => deleteConversation(conv.id, e)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Sidebar Footer */}
      <div className="sidebar-footer">
        <div className="user-badge">
          <div className="avatar">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="user-details">
            <span className="user-name">{user?.name || 'Student User'}</span>
            <span className={`user-role-badge ${isAdmin ? 'admin' : 'student'}`}>
              {isAdmin ? 'Administrator' : 'Student'}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
