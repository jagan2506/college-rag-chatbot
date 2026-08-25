import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { GraduationCap, ShieldCheck, Mail, Lock, User, AlertCircle, X, Sparkles, ArrowRight, Check } from 'lucide-react';

export function AuthModal({ isOpen, onClose, defaultRole = 'student' }) {
  const { login, signup } = useAuth();
  const [tab, setTab] = useState('login'); // 'login' | 'signup'
  const [role, setRole] = useState(defaultRole); // 'student' | 'admin'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (defaultRole) {
      setRole(defaultRole);
      if (defaultRole === 'admin') {
        setEmail('admin@apex.edu');
        setPassword('Admin@123456');
        setTab('login');
      } else {
        setEmail('');
        setPassword('');
      }
    }
  }, [defaultRole, isOpen]);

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
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = (targetRole) => {
    setError(null);
    setRole(targetRole);
    if (targetRole === 'admin') {
      setEmail('admin@apex.edu');
      setPassword('Admin@123456');
      setTab('login');
    } else {
      setName('Alex Rivera');
      setEmail(`student_${Math.floor(Math.random() * 9000 + 1000)}@apex.edu`);
      setPassword('Student@123');
      setTab('signup');
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card max-w-md w-full">
        
        {/* Header */}
        <div className="modal-header pb-4 border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`brand-icon w-10 h-10 rounded-xl flex items-center justify-center ${role === 'admin' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'}`}>
              {role === 'admin' ? <ShieldCheck size={20} /> : <GraduationCap size={20} />}
            </div>
            <div>
              <h3 className="text-lg font-bold text-white leading-tight">
                {role === 'admin' ? 'Administrator Login' : (tab === 'login' ? 'Student Sign In' : 'Create Student Account')}
              </h3>
              <p className="text-xs text-slate-400">
                {role === 'admin' ? 'Campus Knowledge & Vector Management' : 'Ask questions with verified citations'}
              </p>
            </div>
          </div>
          {onClose && (
            <button 
              onClick={onClose} 
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Role Selector Tabs (Student vs Admin) */}
        <div className="pt-4 pb-2">
          <div className="grid grid-cols-2 gap-2 p-1 bg-white/[0.03] border border-white/[0.08] rounded-xl">
            <button
              type="button"
              className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                role === 'student'
                  ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
              }`}
              onClick={() => {
                setRole('student');
                setError(null);
                if (email === 'admin@apex.edu') {
                  setEmail('');
                  setPassword('');
                }
              }}
            >
              <GraduationCap size={15} />
              <span>Student Portal</span>
            </button>

            <button
              type="button"
              className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                role === 'admin'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
              }`}
              onClick={() => {
                setRole('admin');
                setTab('login');
                setEmail('admin@apex.edu');
                setPassword('Admin@123456');
                setError(null);
              }}
            >
              <ShieldCheck size={15} />
              <span>Admin Portal</span>
            </button>
          </div>
        </div>

        {/* Mode Switch (Sign In vs Register - shown only for Student) */}
        {role === 'student' && (
          <div className="auth-tabs my-3">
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
              Create Account
            </button>
          </div>
        )}

        {error && (
          <div className="my-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3 mt-3">
          {tab === 'signup' && role === 'student' && (
            <div className="form-group">
              <label className="form-label text-xs">Full Name</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder="e.g. Alex Rivera"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ paddingLeft: '38px' }}
                />
                <User size={16} className="absolute left-3 top-3 text-slate-400" />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label text-xs">
              {role === 'admin' ? 'Admin Email' : 'Campus Email Address'}
            </label>
            <div className="relative">
              <input
                type="email"
                required
                className="form-input"
                placeholder={role === 'admin' ? 'admin@apex.edu' : 'student@apex.edu'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ paddingLeft: '38px' }}
              />
              <Mail size={16} className="absolute left-3 top-3 text-slate-400" />
            </div>
          </div>

          <div className="form-group">
            <div className="flex items-center justify-between">
              <label className="form-label text-xs">Password</label>
              {role === 'admin' && (
                <span className="text-[11px] text-slate-400 font-mono">Default: Admin@123456</span>
              )}
            </div>
            <div className="relative">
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
              <Lock size={16} className="absolute left-3 top-3 text-slate-400" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full mt-4 py-3 rounded-xl font-bold text-sm text-white shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2 ${
              role === 'admin'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-indigo-500/20'
                : 'bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 shadow-cyan-500/20'
            }`}
          >
            {loading ? 'Authenticating...' : (tab === 'login' ? `Sign In to ${role === 'admin' ? 'Admin Portal' : 'Student Portal'}` : 'Create Account & Launch')}
            {!loading && <ArrowRight size={16} />}
          </button>
        </form>

        {/* 1-Click Quick Demo Pill */}
        <div className="mt-5 pt-4 border-t border-white/[0.08]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              ⚡ Quick 1-Click Autofill
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className="py-2 px-3 rounded-lg text-xs font-medium text-slate-300 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 flex items-center justify-center gap-1.5 transition-all"
              onClick={() => handleQuickDemo('student')}
            >
              <Sparkles size={14} className="text-cyan-400" />
              <span>Fill Student Demo</span>
            </button>
            <button
              type="button"
              className="py-2 px-3 rounded-lg text-xs font-medium text-slate-300 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 flex items-center justify-center gap-1.5 transition-all"
              onClick={() => handleQuickDemo('admin')}
            >
              <ShieldCheck size={14} className="text-indigo-400" />
              <span>Fill Admin Demo</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
