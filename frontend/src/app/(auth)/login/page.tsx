'use client';

import React, { useState } from 'react';
import { useAuth } from '../../../hooks/use-auth';
import { Radio, Shield, Loader2, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
      setLoading(false);
    }
  };

  // Helper function for quick credentials testing
  const handleQuickLogin = (roleEmail: string, rolePass: string) => {
    setEmail(roleEmail);
    setPassword(rolePass);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center px-4 relative overflow-hidden">
      {/* Background radial effects */}
      <div className="absolute w-96 h-96 rounded-full bg-indigo-500/5 blur-3xl -top-20 -left-20 pointer-events-none" />
      <div className="absolute w-96 h-96 rounded-full bg-emerald-500/5 blur-3xl -bottom-20 -right-20 pointer-events-none" />

      <div className="w-full max-w-md">
        {/* Logo / Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-600 mb-4 glow-indigo">
            <Radio className="w-6 h-6 text-white animate-pulse" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">LJRMS CONTROL PANEL</h2>
          <p className="text-xs text-slate-400 mt-1.5 uppercase tracking-widest">
            Live Jump Record Management System
          </p>
        </div>

        {/* Card */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 backdrop-blur-md shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold rounded-lg">
                {error}
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Operations Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. administrator@ljrms.gov"
                className="w-full px-4 py-2.5 bg-slate-950/80 border border-slate-800 focus:border-indigo-500 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Security Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 bg-slate-950/80 border border-slate-800 focus:border-indigo-500 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold text-white rounded-lg shadow-lg shadow-indigo-600/20 hover:shadow-indigo-500/30 disabled:opacity-50 transition-all cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Validating Credentials...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Station</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick login helpers */}
          <div className="mt-8 pt-6 border-t border-slate-800/80">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center mb-4">
              Select Mission Role Credentials
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleQuickLogin('admin@ljrms.gov', 'Admin@123')}
                className="p-2 text-[10px] font-semibold text-left bg-slate-950 hover:bg-slate-800/50 rounded-lg border border-slate-800 hover:border-slate-700 text-slate-300 transition-all flex items-center gap-1.5"
              >
                <Shield className="w-3 h-3 text-rose-400 shrink-0" />
                <span className="truncate">Admin Mode</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('ordo@ljrms.gov', 'Ordo@123')}
                className="p-2 text-[10px] font-semibold text-left bg-slate-950 hover:bg-slate-800/50 rounded-lg border border-slate-800 hover:border-slate-700 text-slate-300 transition-all flex items-center gap-1.5"
              >
                <Radio className="w-3 h-3 text-indigo-400 shrink-0" />
                <span className="truncate">ORDO Officer</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('ahap@ljrms.gov', 'Ahap@123')}
                className="p-2 text-[10px] font-semibold text-left bg-slate-950 hover:bg-slate-800/50 rounded-lg border border-slate-800 hover:border-slate-700 text-slate-300 transition-all flex items-center gap-1.5"
              >
                <Shield className="w-3 h-3 text-emerald-400 shrink-0" />
                <span className="truncate">AHAP Inspector</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('jumper1@ljrms.gov', 'Jumper@123')}
                className="p-2 text-[10px] font-semibold text-left bg-slate-950 hover:bg-slate-800/50 rounded-lg border border-slate-800 hover:border-slate-700 text-slate-300 transition-all flex items-center gap-1.5"
              >
                <Shield className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="truncate">Test Jumper 1</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
