'use client';

import React, { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { Store, Shield, ArrowRight, UserCheck, AlertTriangle } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [tenantId, setTenantId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Quick seed templates for demo evaluators
  const demoAccounts = [
    {
      label: 'Sham Sweets (Owner)',
      tenant: 'shamsweets',
      email: 'admin@shamsweets.com',
      role: 'Owner'
    },
    {
      label: 'Sham Sweets (Kitchen Chief)',
      tenant: 'shamsweets',
      email: 'chef@shamsweets.com',
      role: 'Chef'
    },
    {
      label: 'Royal Dairy Farm (Manager)',
      tenant: 'royal_dairy_farm',
      email: 'manager@royaldairy.com',
      role: 'Manager'
    },
    {
      label: 'Royal Dairy Farm (Billing Cashier)',
      tenant: 'royal_dairy_farm',
      email: 'cashier@royaldairy.com',
      role: 'Cashier'
    }
  ];

  const handleDemoSelect = (acc: typeof demoAccounts[0]) => {
    setTenantId(acc.tenant);
    setEmail(acc.email);
    setPassword('MithasHQ@2026!');
    setErrorMsg(null);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    if (!tenantId || !email || !password) {
      setErrorMsg('Please enter your Tenant Code, Email Address, and Password.');
      setLoading(false);
      return;
    }

    try {
      const res = await signIn('credentials', {
        redirect: false,
        tenantId: tenantId.trim().toLowerCase(),
        email: email.trim(),
        password,
      });

      if (res?.error) {
        setErrorMsg('Authentication failed: Correct details and try again.');
        setLoading(false);
      } else {
        router.push('/dashboard');
        router.refresh();
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected server error occurred.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Visual background details */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-zinc-700/10 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md z-10"
      >
        {/* Brand header */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-gradient-to-tr from-amber-500 to-amber-600 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/10 border border-amber-400/20 mb-3">
            <Store className="w-7 h-7 text-black stroke-[2]" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white font-sans bg-clip-text text-transparent bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200">
            MithasHQ
          </h1>
          <p className="text-zinc-400 text-sm mt-1 text-center font-mono">
            THE OPERATING SYSTEM FOR SWEET SHOPS
          </p>
        </div>

        {/* Primary Portal Box */}
        <div className="bg-[#121215] border border-zinc-800/80 rounded-2xl p-6 shadow-2xl relative">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />
          
          <h2 className="text-xl font-medium text-zinc-100 mb-6 flex items-center gap-2">
            <Shield className="w-5 h-5 text-amber-500" /> Tenant Login Portal
          </h2>

          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-4 bg-red-950/40 border border-red-500/30 rounded-xl p-3 text-red-300 text-xs flex items-start gap-2"
            >
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </motion.div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-2">
                Tenant Code (lowercase)
              </label>
              <input
                type="text"
                value={tenantId}
                onChange={(e) => setTenantId(e.target.value)}
                placeholder="e.g. shamsweets"
                className="w-full bg-[#18181b] border border-zinc-800 focus:border-amber-500/50 rounded-lg px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 outline-none transition-all font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@shamsweets.com"
                className="w-full bg-[#18181b] border border-zinc-800 focus:border-amber-500/50 rounded-lg px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-2">
                User Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-[#18181b] border border-zinc-800 focus:border-amber-500/50 rounded-lg px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 outline-none transition-all"
              />
            </div>

            <button
              id="login-btn"
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-semibold py-2 rounded-lg text-sm flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50 mt-6 shadow-md shadow-amber-500/5"
            >
              {loading ? 'Authenticating...' : 'Sign In to Workspace'}
              <ArrowRight className="w-4 h-4 ml-0.5" />
            </button>
          </form>

          {/* Quick Register link */}
          <div className="mt-6 border-t border-zinc-800/60 pt-4 text-center">
            <p className="text-zinc-500 text-xs">
              Establish a brand new sweet shop?{' '}
              <span
                onClick={() => router.push('/register')}
                className="text-amber-400 hover:text-amber-300 font-medium cursor-pointer transition-colors"
              >
                Register Tenant Workspace
              </span>
            </p>
          </div>
        </div>

        {/* Preset Evaluators */}
        <div className="mt-6 bg-[#0c0c0e]/80 border border-zinc-900 rounded-xl p-4">
          <h3 className="text-xs font-mono text-zinc-400 uppercase tracking-wider mb-3 flex items-center gap-1.5 justify-center">
            <UserCheck className="w-3.5 h-3.5 text-amber-500" /> Evaluation Presets (One-click)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {demoAccounts.map((acc, idx) => (
              <button
                key={idx}
                onClick={() => handleDemoSelect(acc)}
                className="bg-[#121215]/60 hover:bg-zinc-800/40 border border-zinc-800 text-left px-3 py-1.5 rounded-lg text-xs font-sans text-zinc-300 flex flex-col justify-center cursor-pointer transition-all hover:border-zinc-700"
              >
                <span className="font-medium text-amber-400/90 truncate">{acc.label}</span>
                <span className="text-[10px] text-zinc-500 font-mono mt-0.5 truncate">{acc.email}</span>
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
