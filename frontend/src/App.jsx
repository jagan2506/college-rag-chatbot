import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ChatProvider } from './context/ChatContext';
import { LandingPage } from './components/Landing/LandingPage';
import { Navbar } from './components/Common/Navbar';
import { ConversationSidebar } from './components/Chat/ConversationSidebar';
import { ChatInterface } from './components/Chat/ChatInterface';
import { AdminDashboard } from './components/Admin/AdminDashboard';
import { AuthModal } from './components/Auth/AuthModal';

function AppContent() {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  
  // Navigation states: 'landing' | 'chat' | 'admin'
  const [currentView, setCurrentView] = useState('landing');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authDefaultRole, setAuthDefaultRole] = useState('student');
  const [pendingTargetView, setPendingTargetView] = useState('chat');

  const handleLaunchStudent = () => {
    if (isAuthenticated) {
      setCurrentView('chat');
    } else {
      setAuthDefaultRole('student');
      setPendingTargetView('chat');
      setAuthModalOpen(true);
    }
  };

  const handleLaunchAdmin = () => {
    if (isAuthenticated && isAdmin) {
      setCurrentView('admin');
    } else {
      setAuthDefaultRole('admin');
      setPendingTargetView('admin');
      setAuthModalOpen(true);
    }
  };

  const handleOpenAuthWithRole = (role = 'student') => {
    setAuthDefaultRole(role);
    setPendingTargetView(role === 'admin' ? 'admin' : 'chat');
    setAuthModalOpen(true);
  };

  // If user logs in successfully, transition them to the appropriate view
  useEffect(() => {
    if (isAuthenticated && currentView === 'landing' && authModalOpen) {
      setCurrentView(isAdmin && pendingTargetView === 'admin' ? 'admin' : 'chat');
      setAuthModalOpen(false);
    }
  }, [isAuthenticated, isAdmin, currentView, authModalOpen, pendingTargetView]);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#07090e] text-white">
        <div className="text-center">
          <div className="typing-dots justify-center mb-4 flex gap-1">
            <div className="typing-dot w-2.5 h-2.5 bg-cyan-400 rounded-full animate-bounce" />
            <div className="typing-dot w-2.5 h-2.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.2s]" />
            <div className="typing-dot w-2.5 h-2.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.4s]" />
          </div>
          <h2 className="text-lg font-semibold tracking-wide">Initializing CollegeMind AI...</h2>
        </div>
      </div>
    );
  }

  // 1. Landing Page View
  if (currentView === 'landing') {
    return (
      <>
        <LandingPage
          onLaunchApp={handleLaunchStudent}
          onLaunchStudent={handleLaunchStudent}
          onLaunchAdmin={handleLaunchAdmin}
          onOpenAuth={() => handleOpenAuthWithRole('student')}
          onOpenAuthWithRole={handleOpenAuthWithRole}
          onAdminClick={handleLaunchAdmin}
        />

        {/* Global Auth Modal for Login/Signup */}
        <AuthModal
          isOpen={authModalOpen}
          defaultRole={authDefaultRole}
          onClose={() => setAuthModalOpen(false)}
        />
      </>
    );
  }

  // 2. Active Chatbot & Admin Dashboard View
  return (
    <div className="app-container">
      {/* Auth Modal Guard if token expires */}
      <AuthModal
        isOpen={!isAuthenticated}
        defaultRole={authDefaultRole}
        onClose={() => setCurrentView('landing')}
      />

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
            activeView={currentView}
            setActiveView={setCurrentView}
            toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            onGoLanding={() => setCurrentView('landing')}
          />
        )}

        {isAuthenticated && (
          currentView === 'admin' ? (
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
