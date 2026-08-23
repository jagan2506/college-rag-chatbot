import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { GraduationCap, ShieldCheck, Mail, Lock, User, AlertCircle, X, Sparkles } from 'lucide-react';

export function AuthModal({ isOpen, onClose }) {
  const { login, signup } = useAuth();
  const [tab, setTab] = useState('login'); // 'login' | 'signup'
  const [role, setRole] = useState('student'); // 'student' | 'admin'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (tab === 'login') {
        await login(email, password);
      } else {
        await signup(name, email, password, role);
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = (demoRole) => {
    if (demoRole === 'admin') {
      setEmail('admin@apex.edu');
      setPassword('Admin@123456');
      setTab('login');
    } else {
      setName('Alex Rivera');
      setEmail(`student_${Math.floor(Math.random() * 9000 + 1000)}@apex.edu`);
      setPassword('Student@123');
      setRole('student');
      setTab('signup');
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="brand-icon" style={{ width: '32px', height: '32px' }}>
              <GraduationCap size={18} />
            </div>
            <h3 style={{ fontSize: '1.2rem' }}>
              {tab === 'login' ? 'Sign In to Campus AI' : 'Create Student Account'}
            </h3>
          </div>
          {onClose && (
            <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          )}
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${tab === 'login' ? 'active' : ''}`}
            onClick={() => { setTab('login'); setError(null); }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`auth-tab ${tab === 'signup' ? 'active' : ''}`}
            onClick={() => { setTab('signup'); setError(null); }}
          >
            Register
          </button>
        </div>

        {error && (
          <div style={{
            background: 'rgba(244, 63, 94, 0.15)',
            border: '1px solid rgba(244, 63, 94, 0.3)',
            borderRadius: '8px',
            padding: '10px 14px',
            color: '#fb7185',
            fontSize: '0.85rem',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {tab === 'signup' && (
            <>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    required
                    className="form-input"
                    placeholder="e.g. Alex Rivera"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{ paddingLeft: '38px' }}
                  />
                  <User size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#64748b' }} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Account Role</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <button
                    type="button"
                    className={`nav-btn ${role === 'student' ? 'primary' : ''}`}
                    onClick={() => setRole('student')}
                    style={{ justifyContent: 'center', padding: '10px' }}
                  >
                    <GraduationCap size={16} /> Student
                  </button>
                  <button
                    type="button"
                    className={`nav-btn ${role === 'admin' ? 'primary' : ''}`}
                    onClick={() => setRole('admin')}
                    style={{ justifyContent: 'center', padding: '10px' }}
                  >
                    <ShieldCheck size={16} /> Administrator
                  </button>
                </div>
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label">Campus Email Address</label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                required
                className="form-input"
                placeholder="name@apex.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ paddingLeft: '38px' }}
              />
              <Mail size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#64748b' }} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                required
                minLength={6}
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingLeft: '38px' }}
              />
              <Lock size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#64748b' }} />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-new-chat"
            style={{ width: '100%', margin: '20px 0 12px', padding: '12px' }}
          >
            {loading ? 'Authenticating...' : (tab === 'login' ? 'Sign In' : 'Create Account')}
          </button>

          {/* Quick 1-Click Demo Credentials Pill */}
          <div style={{
            marginTop: '16px',
            paddingTop: '14px',
            borderTop: '1px solid rgba(148, 163, 184, 0.12)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}>
            <span style={{ fontSize: '0.74rem', color: '#94a3b8', textAlign: 'center', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              ⚡ 1-Click Demo Logins
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <button
                type="button"
                className="nav-btn"
                onClick={() => handleQuickDemo('admin')}
                style={{ fontSize: '0.78rem', justifyContent: 'center' }}
              >
                <ShieldCheck size={14} color="#f59e0b" /> Fill Admin
              </button>
              <button
                type="button"
                className="nav-btn"
                onClick={() => handleQuickDemo('student')}
                style={{ fontSize: '0.78rem', justifyContent: 'center' }}
              >
                <Sparkles size={14} color="#38bdf8" /> Fill Student
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
