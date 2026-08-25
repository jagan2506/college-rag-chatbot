import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import { ShieldCheck, MessageSquare, LogOut, FileText, Menu, Sparkles } from 'lucide-react';

export function Navbar({ activeView, setActiveView, toggleSidebar, onGoLanding }) {
  const { user, isAdmin, logout } = useAuth();
  const { documents } = useChat();

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <button
          className="nav-btn"
          onClick={toggleSidebar}
          style={{ display: 'flex', padding: '8px' }}
          title="Toggle Navigation Menu"
        >
          <Menu size={18} />
        </button>
        {onGoLanding && (
          <button
            className="nav-btn"
            onClick={onGoLanding}
            title="Return to Landing Page"
            style={{ fontSize: '0.78rem' }}
          >
            <Sparkles size={14} className="text-cyan-400" />
            <span>Landing Page</span>
          </button>
        )}
        <div>
          <h2 className="view-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {activeView === 'chat' ? 'Campus Knowledge Assistant' : 'Admin Document Management'}
          </h2>
        </div>
      </div>

      <div className="navbar-right">
        {/* Knowledge Base Live Pill */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '6px 12px',
          background: 'rgba(6, 182, 212, 0.1)',
          border: '1px solid rgba(6, 182, 212, 0.25)',
          borderRadius: '9999px',
          fontSize: '0.78rem',
          color: '#22d3ee'
        }}>
          <FileText size={13} />
          <span>{documents.length} Active Docs</span>
        </div>

        {/* View Switcher for Admins */}
        {isAdmin && (
          <button
            className={`nav-btn ${activeView === 'admin' ? 'primary' : ''}`}
            onClick={() => setActiveView(activeView === 'chat' ? 'admin' : 'chat')}
          >
            {activeView === 'chat' ? (
              <>
                <ShieldCheck size={16} color="#fbbf24" />
                <span>Admin Portal</span>
              </>
            ) : (
              <>
                <MessageSquare size={16} />
                <span>Student Chat</span>
              </>
            )}
          </button>
        )}

        {/* Logout */}
        <button
          className="nav-btn"
          onClick={logout}
          title={`Signed in as ${user?.name} (${user?.email})`}
        >
          <LogOut size={16} />
          <span style={{ display: 'none', md: 'inline' }}>Logout</span>
        </button>
      </div>
    </nav>
  );
}
