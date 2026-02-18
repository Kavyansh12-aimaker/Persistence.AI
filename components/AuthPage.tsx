
import React, { useState, useEffect } from 'react';
import { login, register, initiatePasswordReset, verifyResetCode, completePasswordReset, ResetTransmission } from '../services/authService';
import { User } from '../types';

interface AuthPageProps {
  onAuthSuccess: (user: User) => void;
}

type AuthMode = 'login' | 'register' | 'forgot';
type ForgotStep = 'email' | 'code' | 'reset';

export const AuthPage: React.FC<AuthPageProps> = ({ onAuthSuccess }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [forgotStep, setForgotStep] = useState<ForgotStep>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Simulated Inbox state
  const [inbox, setInbox] = useState<ResetTransmission | null>(null);
  const [showInbox, setShowInbox] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const user = login(email, password);
        onAuthSuccess(user);
      } else if (mode === 'register') {
        const user = register(email, password);
        onAuthSuccess(user);
      } else if (mode === 'forgot') {
        if (forgotStep === 'email') {
          const transmission = await initiatePasswordReset(email);
          setInbox(transmission);
          setForgotStep('code');
          setSuccess('Security Dispatch sent to your System Inbox (Top Right).');
          // Fallback for developers
          console.log('%c[VIRTUAL MAIL SYSTEM]', 'color: #fff; background: #000; padding: 4px; border-radius: 4px;', `Your code is: ${transmission.code}`);
        } else if (forgotStep === 'code') {
          verifyResetCode(email, code);
          setForgotStep('reset');
        } else if (forgotStep === 'reset') {
          completePasswordReset(email, password);
          setMode('login');
          setSuccess('Security protocol updated. Access granted.');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);
    setError('');
    setSuccess('');
    setForgotStep('email');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#050505] relative overflow-hidden">
      {/* Background Decorative Element */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Simulated Notification Toast - Made more prominent */}
      {inbox && (
        <div 
          onClick={() => setShowInbox(true)}
          className={`fixed top-8 right-8 z-[100] bg-white text-black p-6 rounded-[24px] shadow-[0_20px_60px_rgba(255,255,255,0.3)] cursor-pointer hover:scale-105 transition-all ${!showInbox ? 'animate-bounce' : 'opacity-50'}`}
        >
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-3 h-3 bg-red-600 rounded-full animate-ping absolute inset-0" />
              <div className="w-3 h-3 bg-red-500 rounded-full relative" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em]">New Security Dispatch</p>
              <p className="text-[9px] font-bold opacity-60">Click to reveal code</p>
            </div>
          </div>
        </div>
      )}

      <div className="w-full max-w-md space-y-12">
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-black tracking-tighter text-white uppercase drop-shadow-[0_0_12px_rgba(255,255,255,0.3)]">
            Persistence
          </h1>
          <p className="text-zinc-600 text-[10px] font-bold tracking-[0.4em] uppercase">
            {mode === 'forgot' ? 'Security Recovery' : 'Secure Terminal Access'}
          </p>
        </div>

        <div className="bg-zinc-950 p-10 rounded-[48px] border border-zinc-900 shadow-2xl space-y-8">
          <div className="flex gap-8 border-b border-zinc-900 pb-4">
            <button 
              type="button"
              onClick={() => switchMode('login')}
              className={`text-[10px] font-bold uppercase tracking-widest transition-all ${mode === 'login' ? 'text-white border-b-2 border-white pb-1' : 'text-zinc-700'}`}
            >
              Login
            </button>
            <button 
              type="button"
              onClick={() => switchMode('register')}
              className={`text-[10px] font-bold uppercase tracking-widest transition-all ${mode === 'register' ? 'text-white border-b-2 border-white pb-1' : 'text-zinc-700'}`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {(mode !== 'forgot' || (mode === 'forgot' && forgotStep === 'email')) && (
              <div className="space-y-2">
                <label className="block text-[9px] font-bold text-zinc-700 uppercase tracking-[0.3em]">Email Designation</label>
                <input 
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="USER@DOMAIN.COM"
                  className="w-full bg-transparent border-b-2 border-zinc-900 py-3 text-lg font-bold focus:border-white outline-none transition-all placeholder:text-zinc-900 text-white"
                />
              </div>
            )}

            {mode === 'forgot' && forgotStep === 'code' && (
              <div className="space-y-2">
                <label className="block text-[9px] font-bold text-zinc-700 uppercase tracking-[0.3em]">Verification Vector (6-Digit Code)</label>
                <input 
                  type="text"
                  required
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="000000"
                  className="w-full bg-transparent border-b-2 border-zinc-900 py-3 text-2xl font-black focus:border-white outline-none transition-all placeholder:text-zinc-900 text-white tracking-[0.5em]"
                />
                <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mt-4">
                  Check the <span className="text-white">notification in the top-right corner</span> for your code.
                </p>
              </div>
            )}

            {(mode !== 'forgot' || (mode === 'forgot' && forgotStep === 'reset')) && (
              <div className="space-y-2">
                <label className="block text-[9px] font-bold text-zinc-700 uppercase tracking-[0.3em]">
                  {mode === 'forgot' ? 'New Security Protocol' : 'Security Protocol (Password)'}
                </label>
                <input 
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent border-b-2 border-zinc-900 py-3 text-lg font-bold focus:border-white outline-none transition-all placeholder:text-zinc-900 text-white"
                />
              </div>
            )}

            {error && (
              <p className="text-red-500 text-[10px] font-bold uppercase tracking-widest animate-pulse">
                Error: {error}
              </p>
            )}

            {success && (
              <p className="text-emerald-500 text-[10px] font-bold uppercase tracking-widest">
                {success}
              </p>
            )}

            <div className="space-y-6">
              <button 
                type="submit"
                disabled={loading}
                className="w-full py-5 white-gradient text-black font-black uppercase tracking-[0.5em] text-[11px] rounded-full shine-glow hover:shine-glow-intense transition-all transform hover:scale-[1.02] active:scale-95 disabled:opacity-50"
              >
                {loading ? 'Processing...' : 
                  mode === 'login' ? 'Authorize Access' : 
                  mode === 'register' ? 'Create Credentials' : 
                  forgotStep === 'email' ? 'Initiate Recovery' :
                  forgotStep === 'code' ? 'Verify Code' : 'Override Password'
                }
              </button>

              {mode === 'login' && (
                <button 
                  type="button"
                  onClick={() => switchMode('forgot')}
                  className="w-full text-center text-[9px] font-bold text-zinc-700 uppercase tracking-widest hover:text-white transition-colors"
                >
                  Forgot Security Protocol?
                </button>
              )}

              {(mode === 'forgot' || mode === 'register') && (
                <button 
                  type="button"
                  onClick={() => switchMode('login')}
                  className="w-full text-center text-[9px] font-bold text-zinc-700 uppercase tracking-widest hover:text-white transition-colors"
                >
                  Return to Login
                </button>
              )}
            </div>
          </form>
        </div>

        <p className="text-center text-[9px] text-zinc-800 font-bold uppercase tracking-[0.2em] max-w-[200px] mx-auto">
          Your disciplines are stored locally and secured within this terminal session.
        </p>
      </div>

      {/* Mock Inbox Modal */}
      {showInbox && inbox && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/95 backdrop-blur-xl">
          <div className="w-full max-w-2xl bg-zinc-950 border border-zinc-800 rounded-[48px] overflow-hidden shadow-[0_0_100px_rgba(255,255,255,0.05)]">
            <div className="bg-zinc-900/50 p-8 flex justify-between items-center border-b border-zinc-800">
              <div className="flex gap-4 items-center">
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-black font-black">P</div>
                <div>
                  <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-white">System Dispatch</h3>
                  <p className="text-[9px] text-zinc-500 uppercase tracking-widest">Persistence Security Unit</p>
                </div>
              </div>
              <button 
                onClick={() => setShowInbox(false)}
                className="w-10 h-10 flex items-center justify-center text-zinc-600 hover:text-white transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-12 space-y-8 font-mono overflow-y-auto max-h-[60vh] scrollbar-hide">
              <div className="space-y-4">
                <div className="flex gap-4 border-b border-zinc-900 pb-2">
                  <span className="text-zinc-700 text-[10px] uppercase font-bold w-12">From:</span>
                  <span className="text-white text-[10px]">noreply@persistence.ai</span>
                </div>
                <div className="flex gap-4 border-b border-zinc-900 pb-2">
                  <span className="text-zinc-700 text-[10px] uppercase font-bold w-12">To:</span>
                  <span className="text-white text-[10px]">{inbox.email}</span>
                </div>
                <div className="flex gap-4 border-b border-zinc-900 pb-2">
                  <span className="text-zinc-700 text-[10px] uppercase font-bold w-12">Date:</span>
                  <span className="text-white text-[10px]">{new Date(inbox.timestamp).toLocaleString()}</span>
                </div>
              </div>

              <div className="whitespace-pre-wrap text-[11px] leading-relaxed text-zinc-300 tracking-tight">
                {inbox.body}
              </div>
              
              <div className="pt-8 border-t border-zinc-900">
                <p className="text-[10px] text-zinc-700 uppercase tracking-[0.2em]">End of Transmission</p>
              </div>
            </div>

            <div className="p-8 bg-zinc-900/20 border-t border-zinc-800 flex justify-center">
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(inbox.code);
                  setShowInbox(false);
                }}
                className="px-10 py-4 border border-zinc-800 rounded-full text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-500 hover:text-white hover:border-white transition-all"
              >
                Copy Recovery Code & Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
