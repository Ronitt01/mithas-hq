'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Store, 
  ChefHat, 
  Receipt, 
  Sparkles, 
  LogOut, 
  User, 
  Menu, 
  X, 
  ChevronRight, 
  Calendar,
  Building,
  ClipboardList
} from 'lucide-react';

interface SidebarProps {
  user: {
    name: string;
    email: string;
    role: string;
    tenantId: string;
    tenantName: string;
  };
  children: React.ReactNode;
}

export default function DashboardShellClient({ user, children }: SidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get('tab') || 'catalog';
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems = [
    { id: 'catalog', label: 'Catalog & Stock', icon: WarehouseIcon, description: 'Products, Pricing & Stock level' },
    { id: 'production', label: 'Kitchen & Production', icon: ChefHat, description: 'Planned batches & cooking log' },
    { id: 'ledger', label: 'Ledger & B2B CRM', icon: Receipt, description: 'Outstanding invoices & collection' },
    { id: 'ai', label: 'MithasHQ AI Advisor', icon: Sparkles, description: 'Autonomous CFO consultant' },
  ];

  // Helper helper
  function WarehouseIcon(props: any) {
    return <ClipboardList className={props.className} />;
  }

  const navigateTab = (id: string) => {
    router.push(`/dashboard?tab=${id}`);
    setMobileOpen(false);
  };

  const getRoleBadgeStyle = (role: string) => {
    switch (role) {
      case 'Owner':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'Manager':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'Cashier':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case 'Production Staff':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case 'Delivery Staff':
        return 'bg-zinc-500/20 text-zinc-300 border-zinc-500/30';
      default:
        return 'bg-zinc-800 text-zinc-400 border-zinc-700/50';
    }
  };

  return (
    <>
      {/* 1. Mobile top header bar */}
      <div className="md:hidden w-full bg-[#0c0c0e] border-b border-zinc-800/80 px-4 py-3 flex items-center justify-between z-40 sticky top-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
            <Store className="w-5 h-5 text-black stroke-[2]" />
          </div>
          <div>
            <span className="font-bold text-white text-sm bg-clip-text text-transparent bg-gradient-to-r from-amber-200 to-amber-400">{user.tenantName}</span>
            <span className="text-[10px] font-mono text-zinc-500 block h-3">Code: {user.tenantId}</span>
          </div>
        </div>
        <button 
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-1 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-zinc-700 cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* 2. Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-72 bg-[#0c0c0e] border-r border-zinc-900/90 h-screen sticky top-0 shrink-0 select-none">
        {/* Brand Banner */}
        <div className="p-6 border-b border-zinc-900/60 flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-amber-500 to-amber-600 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/5 border border-amber-400/10">
            <Store className="w-5 h-5 text-black stroke-[2]" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white font-sans bg-clip-text text-transparent bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200">
              MithasHQ
            </h1>
            <p className="text-[10px] text-zinc-500 font-mono tracking-wider">SWEET SHOP OPERATING SYSTEM</p>
          </div>
        </div>

        {/* Tenant Indicator Card */}
        <div className="mx-4 my-4 p-3 bg-[#121215] border border-zinc-900 rounded-xl">
          <div className="flex items-center gap-2">
            <Building className="w-4 h-4 text-amber-500 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-zinc-200 truncate">{user.tenantName}</p>
              <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest mt-0.5">Code: {user.tenantId}</p>
            </div>
          </div>
        </div>

        {/* Dynamic Nav Menu */}
        <nav className="flex-1 px-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigateTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all group cursor-pointer border ${
                  active 
                    ? 'bg-amber-500/10 border-amber-500/30 text-white shadow-sm shadow-amber-500/5' 
                    : 'bg-transparent border-transparent text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200 hover:border-zinc-800'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 transition-transform ${active ? 'text-amber-500 scale-110' : 'text-zinc-500 group-hover:text-zinc-300'}`} />
                <div className="min-w-0">
                  <p className="text-xs font-medium">{item.label}</p>
                  <p className={`text-[9px] font-light truncate ${active ? 'text-amber-400/60' : 'text-zinc-600'}`}>{item.description}</p>
                </div>
                {active && <ChevronRight className="w-3.5 h-3.5 ml-auto text-amber-500" />}
              </button>
            );
          })}
        </nav>

        {/* Footer Authenticated details */}
        <div className="p-4 border-t border-zinc-900/60 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700/80 flex items-center justify-center text-zinc-300 shadow-sm shrink-0">
              <User className="w-4 h-4 text-amber-500" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <p className="text-xs font-semibold text-zinc-200 truncate leading-none">{user.name}</p>
              </div>
              <span className={`text-[8px] px-1.5 py-0.5 rounded border ${getRoleBadgeStyle(user.role)} uppercase font-mono mt-1 inline-block leading-none font-medium`}>
                {user.role}
              </span>
            </div>
          </div>

          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="w-full bg-[#121215] hover:bg-red-950/20 border border-zinc-800 hover:border-red-500/30 text-zinc-400 hover:text-red-300 transition-colors py-2 rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out Session
          </button>
        </div>
      </aside>

      {/* 3. Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black z-30 md:hidden"
            />
            <motion.aside 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed top-0 bottom-0 left-0 w-64 bg-[#0c0c0e] border-r border-zinc-900 z-40 p-4 flex flex-col md:hidden"
            >
              {/* Header */}
              <div className="flex items-center gap-2 mb-6">
                <Store className="w-5 h-5 text-amber-500" />
                <div>
                  <h1 className="text-base font-bold text-white leading-none">MithasHQ</h1>
                  <p className="text-[8px] text-zinc-500 font-mono tracking-wider mt-0.5">SWEET SHOP OPERATIONS</p>
                </div>
                <button 
                  onClick={() => setMobileOpen(false)}
                  className="ml-auto p-1 text-zinc-500 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Tenant info */}
              <div className="p-3 bg-[#121215] rounded-lg border border-zinc-900 mb-6">
                <p className="text-xs font-semibold text-zinc-200 truncate">{user.tenantName}</p>
                <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest leading-none mt-1">Tenant ID: {user.tenantId}</p>
              </div>

              {/* Navigation */}
              <nav className="flex-1 space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => navigateTab(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-all border ${
                        active 
                          ? 'bg-amber-500/20 border-amber-500/30 text-white' 
                          : 'bg-transparent border-transparent text-zinc-400'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-xs font-medium">{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Auth footer */}
              <div className="border-t border-zinc-900 pt-4 mt-auto">
                <p className="text-xs font-semibold text-zinc-200">{user.name}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className={`text-[8px] px-1 py-0.5 rounded border ${getRoleBadgeStyle(user.role)}`}>
                    {user.role}
                  </span>
                  <button 
                    onClick={() => signOut({ callbackUrl: '/login' })}
                    className="text-[10px] text-red-400 hover:text-red-300 font-mono flex items-center gap-1"
                  >
                    <LogOut className="w-3 h-3" /> OUT
                  </button>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* 4. Active Main View Container Frame */}
      <main className="flex-1 min-w-0 h-screen overflow-y-auto p-4 md:p-8">
        <div className="max-w-7xl mx-auto h-full flex flex-col">
          {children}
        </div>
      </main>
    </>
  );
}
