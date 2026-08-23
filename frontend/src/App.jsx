import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ChatProvider } from './context/ChatContext';
import { Navbar } from './components/Common/Navbar';
import { ConversationSidebar } from './components/Chat/ConversationSidebar';
import { ChatInterface } from './components/Chat/ChatInterface';
import { AdminDashboard } from './components/Admin/AdminDashboard';
import { AuthModal } from './components/Auth/AuthModal';

function AppContent() {
  const { isAuthenticated, loading } = useAuth();
  const [activeView, setActiveView] = useState('chat'); // 'chat' | 'admin'
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#090d16',
        color: '#f8fafc'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div className="typing-dots" style={{ justifyContent: 'center', marginBottom: '16px' }}>
            <div className="typing-dot" style={{ width: '10px', height: '10px' }} />
            <div className="typing-dot" style={{ width: '10px', height: '10px' }} />
            <div className="typing-dot" style={{ width: '10px', height: '10px' }} />
          </div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: '600' }}>Initializing Apex Campus AI...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Auth Modal Guard */}
      <AuthModal isOpen={!isAuthenticated} onClose={() => {}} />

      {/* Sidebar for Conversations */}
      {isAuthenticated && (
        <ConversationSidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
      )}

      {/* Main View Area */}
      <div className="main-view">
        {isAuthenticated && (
          <Navbar
            activeView={activeView}
            setActiveView={setActiveView}
            toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          />
        )}

        {isAuthenticated && (
          activeView === 'admin' ? (
            <AdminDashboard />
          ) : (
            <ChatInterface />
          )
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ChatProvider>
        <AppContent />
      </ChatProvider>
    </AuthProvider>
  );
}
