'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { PlusCircle, ArrowLeft, CheckCircle2, ShieldAlert, Store, Landmark, Mail, Lock } from 'lucide-react';

export default function RegisterTenantPage() {
  const router = useRouter();
  
  // Form fields
  const [tenantId, setTenantId] = useState('');
  const [tenantName, setTenantName] = useState('');
  const [gst, setGst] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    // Form inputs checks
    if (!tenantId || !tenantName || !adminName || !adminEmail || !adminPassword) {
      setErrorMsg('Please specify all required fields marked with an asterisk (*).');
      setLoading(false);
      return;
    }

    try {
      const resp = await fetch('/api/register-tenant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tenantId,
          tenantName,
          gst,
          phone,
          address,
          adminName,
          adminEmail,
          adminPassword,
        }),
      });

      const data = await resp.json();

      if (!resp.ok) {
        throw new Error(data.error || 'Server rejected registration template.');
      }

      setSuccess(true);
    } catch (err: any) {
      setErrorMsg(err.message || 'Server error occurred during tenant configuration.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-[#09090b] flex flex-col items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md bg-[#121215] border border-zinc-800 p-8 rounded-2xl shadow-xl text-center relative"
        >
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500 to-transparent" />
          <div className="w-14 h-14 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/30">
            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2 font-sans">Workspace Provisioned!</h2>
          <p className="text-zinc-400 text-sm mb-6 font-sans">
            Your Sweet Shop ERP tenant partition <strong>{tenantId.toLowerCase()}</strong> is successfully mounted. Default recipes, baseline ingredients, and your Owner account are seeded.
          </p>

          <button
            onClick={() => router.push('/login')}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-black font-semibold py-2 rounded-lg text-sm cursor-pointer transition-colors"
          >
            Go To Portal Sign-In
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 py-12 px-4 relative overflow-hidden flex flex-col items-center justify-center">
      {/* Decorative Blur */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl z-10"
      >
        {/* Back and title */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => router.push('/login')}
            className="text-zinc-400 hover:text-white text-xs font-mono flex items-center gap-1 cursor-pointer transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
          </button>
          <span className="text-[10px] text-amber-500 font-mono tracking-widest uppercase bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
            Enterprise Module
          </span>
        </div>

        <div className="text-left mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Register Shop Workspace</h1>
          <p className="text-zinc-400 text-sm">
            Launch a fully-insulated tenant environment to forecast catering, stock materials, record restaurant invoices, and utilize MithasHQ's expert Co-pilot.
          </p>
        </div>

        {errorMsg && (
          <div className="mb-6 bg-red-950/40 border border-red-500/30 rounded-xl p-4 text-red-300 text-sm flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Setup Interrupted</p>
              <p className="text-xs text-red-400/90 mt-0.5">{errorMsg}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Tenant specifications */}
          <div className="bg-[#121215] border border-zinc-800/80 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-sm font-semibold text-amber-400 font-mono flex items-center gap-1.5 border-b border-zinc-800/60 pb-2">
              <Store className="w-4 h-4" /> 1. Sweet Shop / Dairy Business Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-2">
                  Tenant Code (Lowercase Only) *
                </label>
                <input
                  type="text"
                  required
                  value={tenantId}
                  onChange={(e) => setTenantId(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                  placeholder="e.g. laxmisweets (alphanumeric)"
                  className="w-full bg-[#18181b] border border-zinc-800 focus:border-amber-500/50 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition-all font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-2">
                  Business / Store Name *
                </label>
                <input
                  type="text"
                  required
                  value={tenantName}
                  onChange={(e) => setTenantName(e.target.value)}
                  placeholder="e.g. Laxmi Confectioners"
                  className="w-full bg-[#18181b] border border-zinc-800 focus:border-amber-500/50 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-2">
                  GSTIN Registration (Optional)
                </label>
                <input
                  type="text"
                  value={gst}
                  onChange={(e) => setGst(e.target.value)}
                  placeholder="e.g. 07AAAAA0000A1Z0"
                  className="w-full bg-[#18181b] border border-zinc-800 focus:border-amber-500/50 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition-all font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-2">
                  Store Contact Phone
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +91 98888 77777"
                  className="w-full bg-[#18181b] border border-zinc-800 focus:border-amber-500/50 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition-all"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-2">
                  Factory/Outlet Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Main Ring Road, Block C, Rohini, Delhi"
                  className="w-full bg-[#18181b] border border-zinc-800 focus:border-amber-500/50 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition-all"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Owner profile */}
          <div className="bg-[#121215] border border-zinc-800/80 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-sm font-semibold text-amber-400 font-mono flex items-center gap-1.5 border-b border-zinc-800/60 pb-2">
              <Landmark className="w-4 h-4" /> 2. Primary Owner Credentials
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  placeholder="e.g. Ramesh Chandra"
                  className="w-full bg-[#18181b] border border-zinc-800 focus:border-amber-500/50 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-2">
                  Owner Email Address (Unique ID) *
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="e.g. ramesh@laxmisweets.com"
                    className="w-full bg-[#18181b] border border-zinc-800 focus:border-amber-500/50 rounded-lg pl-9 pr-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition-all"
                  />
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-zinc-600" />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-2">
                  Secure Password *
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Create a strong account password"
                    className="w-full bg-[#18181b] border border-zinc-800 focus:border-amber-500/50 rounded-lg pl-9 pr-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition-all"
                  />
                  <Lock className="absolute left-3 top-2.5 w-4 h-4 text-zinc-600" />
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-semibold py-2.5 rounded-lg text-sm flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50 shadow-lg shadow-amber-500/10"
          >
            <PlusCircle className="w-5 h-5 stroke-[2]" />
            {loading ? 'Configuring sweet shop engine...' : 'Deploy isolated ERP Tenant'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
