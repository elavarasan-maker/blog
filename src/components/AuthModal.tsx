import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, User, Lock, Sparkles, AlertCircle } from 'lucide-react';
import { api } from '../lib/api.js';
import { User as UserType } from '../types.js';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: UserType, token: string) => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
];

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(PRESET_AVATARS[0]);
  const [customAvatar, setCustomAvatar] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const { user, token } = await api.login(username, password);
        onAuthSuccess(user, token);
        onClose();
      } else {
        const avatar = customAvatar.trim() || selectedAvatar;
        const { user, token } = await api.register(username, password, avatar);
        onAuthSuccess(user, token);
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleModeToggle = () => {
    setIsLogin(!isLogin);
    setError('');
    setUsername('');
    setPassword('');
  };

  return (
    <div id="auth-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-stone-900/60 backdrop-blur-xs"
      />

      {/* Modal Card */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        transition={{ type: 'spring', duration: 0.4 }}
        className="relative w-full max-w-md overflow-hidden rounded-xl border border-stone-200 bg-[#FDFDFB] p-6 shadow-2xl md:p-8"
      >
        {/* Close Button */}
        <button
          id="close-auth-modal-btn"
          onClick={onClose}
          className="absolute top-4 right-4 rounded-full p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-600 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="mb-6 text-center">
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="inline-flex items-center justify-center rounded-full bg-stone-100 p-3 mb-3 text-stone-700"
          >
            <Sparkles className="h-6 w-6" />
          </motion.div>
          <h2 id="auth-modal-title" className="font-serif text-2xl font-semibold tracking-tight text-stone-900">
            {isLogin ? 'Welcome Back' : 'Join Our Community'}
          </h2>
          <p className="text-sm text-stone-500 mt-1">
            {isLogin ? 'Sign in to publish posts and interact' : 'Create an account to start writing and commenting'}
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 flex items-start gap-2 rounded-lg bg-red-50 p-3.5 text-xs text-red-700 border border-red-100"
          >
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-stone-500 mb-1.5">
              Username
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-stone-400">
                <User className="h-4 w-4" />
              </span>
              <input
                id="auth-username-input"
                type="text"
                required
                minLength={3}
                placeholder="e.g. wanderer"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-lg border border-stone-200 bg-white py-2.5 pl-10 pr-4 text-sm text-stone-900 placeholder-stone-400 focus:border-stone-400 focus:outline-hidden transition-all shadow-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-stone-500 mb-1.5">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-stone-400">
                <Lock className="h-4 w-4" />
              </span>
              <input
                id="auth-password-input"
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-stone-200 bg-white py-2.5 pl-10 pr-4 text-sm text-stone-900 placeholder-stone-400 focus:border-stone-400 focus:outline-hidden transition-all shadow-xs"
              />
            </div>
          </div>

          {/* Registration avatar selections */}
          {!isLogin && (
            <div className="border-t border-stone-100 pt-4 mt-4">
              <label className="block text-xs font-medium uppercase tracking-wider text-stone-500 mb-2">
                Choose Profile Avatar
              </label>
              
              {/* Preset Avatars */}
              <div className="flex gap-2.5 mb-3 overflow-x-auto py-1">
                {PRESET_AVATARS.map((url) => {
                  const isSelected = selectedAvatar === url && !customAvatar;
                  return (
                    <button
                      id={`preset-avatar-${url.slice(-10)}`}
                      key={url}
                      type="button"
                      onClick={() => {
                        setSelectedAvatar(url);
                        setCustomAvatar('');
                      }}
                      className={`relative h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 transition-all duration-200 ${
                        isSelected
                          ? 'border-stone-800 scale-105 shadow-md'
                          : 'border-transparent opacity-60 hover:opacity-100 hover:scale-105'
                      }`}
                    >
                      <img src={url} alt="Avatar option" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                    </button>
                  );
                })}
              </div>

              {/* Custom Avatar URL */}
              <div>
                <input
                  id="auth-custom-avatar-input"
                  type="url"
                  placeholder="Or paste image URL..."
                  value={customAvatar}
                  onChange={(e) => setCustomAvatar(e.target.value)}
                  className="w-full rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs text-stone-900 placeholder-stone-400 focus:border-stone-400 focus:outline-hidden transition-all shadow-xs"
                />
              </div>
            </div>
          )}

          <button
            id="auth-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-stone-900 py-2.5 text-sm font-semibold text-white hover:bg-stone-800 focus:outline-hidden disabled:bg-stone-300 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Processing...
              </span>
            ) : (
              isLogin ? 'Sign In' : 'Create Account'
            )}
          </button>
        </form>

        {/* Footer Mode Switcher */}
        <div className="mt-6 text-center border-t border-stone-100 pt-4">
          <button
            id="auth-mode-switch-btn"
            type="button"
            onClick={handleModeToggle}
            className="text-xs text-stone-500 hover:text-stone-900 transition-colors underline underline-offset-4 cursor-pointer"
          >
            {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
