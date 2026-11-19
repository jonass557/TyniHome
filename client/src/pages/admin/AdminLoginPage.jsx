import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, Lock, Mail, ArrowRight, AlertCircle, KeyRound, Building } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

export function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide your admin email and password');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await login(email, password);
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid administrative credentials');
    } finally {
      setSubmitting(false);
    }
  };

  // Quick fill helper for the seeded credentials
  const fillSeedCredentials = () => {
    setEmail('admin@tinyhome.co.uk');
    setPassword('Admin123!*');
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-700/20 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center space-y-3">
        <Link to="/" className="inline-flex items-center space-x-3 group justify-center">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-800 to-brand-600 flex items-center justify-center text-white font-serif font-bold text-2xl shadow-xl shadow-brand-700/30">
            T
          </div>
        </Link>
        <h2 className="font-serif text-3xl font-bold tracking-tight text-white">
          Administrator Portal
        </h2>
        <p className="text-xs text-slate-400">
          Secure Order Management & Administration System
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        <div className="bg-slate-900/90 backdrop-blur-xl py-8 px-6 sm:px-10 shadow-2xl rounded-3xl border border-slate-800 space-y-6">
          {error && (
            <div className="p-4 rounded-xl bg-rose-950/80 border border-rose-800/80 text-rose-300 text-xs font-medium flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Administrator Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@tinyhome.co.uk"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-700 bg-slate-950/80 text-white text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none placeholder:text-slate-600"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-700 bg-slate-950/80 text-white text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none placeholder:text-slate-600"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-brand-700 hover:bg-brand-600 text-white font-bold text-sm shadow-lg shadow-brand-700/30 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <Shield className="w-4 h-4" />
              <span>{submitting ? 'Verifying Credentials...' : 'Sign In to Dashboard'}</span>
            </button>
          </form>

          {/* Quick Seed Credentials Box */}
          <div className="pt-4 border-t border-slate-800">
            <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-800 text-xs space-y-2">
              <div className="flex items-center justify-between text-slate-400">
                <span className="font-semibold text-slate-300 flex items-center space-x-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-brand-400" />
                  <span>Pre-configured Admin Access:</span>
                </span>
                <button
                  type="button"
                  onClick={fillSeedCredentials}
                  className="text-brand-400 hover:text-brand-300 font-semibold underline text-[11px]"
                >
                  Auto-fill
                </button>
              </div>
              <p className="text-[11px] text-slate-500 font-mono">
                admin@tinyhome.co.uk / Admin123!*
              </p>
            </div>
          </div>

          <div className="text-center pt-2">
            <Link to="/" className="text-xs text-slate-400 hover:text-white transition-colors">
              &larr; Return to Public Storefront
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
