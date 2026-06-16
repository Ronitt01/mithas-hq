import React, { useState } from 'react';
import { Tenant, UserRole } from '../types';
import { ChevronDown, Shield, LogOut, Store, Plus, Sparkles } from 'lucide-react';

interface HeaderProps {
  currentTenant: Tenant;
  tenants: Tenant[];
  onSelectTenant: (tenantId: string) => void;
  currentRole: UserRole;
  onSelectRole: (role: UserRole) => void;
  onAddTenant: (name: string) => void;
  aiConnected: boolean;
  onOpenAiAssistant: () => void;
}

export default function Header({
  currentTenant,
  tenants,
  onSelectTenant,
  currentRole,
  onSelectRole,
  onAddTenant,
  aiConnected,
  onOpenAiAssistant
}: HeaderProps) {
  const [showTenantDropdown, setShowTenantDropdown] = useState(false);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTenantName, setNewTenantName] = useState('');

  const handleCreateTenantSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTenantName.trim()) {
      onAddTenant(newTenantName.trim());
      setNewTenantName('');
      setShowAddModal(false);
    }
  };

  const roles: UserRole[] = ['Owner', 'Manager', 'Cashier', 'Production Staff', 'Delivery Staff'];

  return (
    <header className="h-14 border-b border-[#27272a] bg-[#09090b] flex items-center justify-between px-6 shrink-0 z-30 select-none">
      {/* Brand & Switching */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-white text-black flex items-center justify-center font-black rounded-md text-base leading-none">
          M
        </div>
        <span className="font-bold text-lg text-white tracking-tight">MithasHQ</span>
        <div className="h-5 w-[1px] bg-[#27272a] mx-2"></div>

        {/* Tenant Selector */}
        <div className="relative">
          <button 
            id="tenant-select-btn"
            onClick={() => setShowTenantDropdown(!showTenantDropdown)}
            className="flex items-center gap-1.5 text-sm text-[#a1a1aa] hover:text-[#fafafa] transition-colors focus:outline-none cursor-pointer"
          >
            <Store className="w-4 h-4 text-[#a1a1aa]" />
            <span className="font-medium text-[#fafafa]">{currentTenant.name}</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>

          {showTenantDropdown && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setShowTenantDropdown(false)}
              />
              <div className="absolute left-0 mt-2 w-56 bg-[#09090b] border border-[#27272a] rounded-lg shadow-xl py-1 z-50">
                <div className="px-3 py-2 text-xs font-semibold text-[#71717a] border-b border-[#27272a] uppercase tracking-wider">
                  Select Tenant Shop
                </div>
                {tenants.map(t => (
                  <button
                    key={t.id}
                    onClick={() => {
                        onSelectTenant(t.id);
                        setShowTenantDropdown(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-sm flex items-center justify-between transition-colors cursor-pointer ${
                      t.id === currentTenant.id ? 'bg-[#18181b] text-white font-medium' : 'text-[#a1a1aa] hover:bg-[#18181b] hover:text-white'
                    }`}
                  >
                    <span>{t.name}</span>
                    {t.id === currentTenant.id && (
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    )}
                  </button>
                ))}
                <div className="border-t border-[#27272a] mt-1 pt-1">
                  <button
                    onClick={() => {
                      setShowAddModal(true);
                      setShowTenantDropdown(false);
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-[#6366f1] hover:bg-[#18181b] flex items-center gap-2 font-medium cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Register New Shop
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* AI Chip & RBAC Role Selector */}
      <div className="flex items-center gap-4">
        {/* AI Assistant Trigger */}
        <button
          onClick={onOpenAiAssistant}
          className="flex items-center gap-1.5 bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] text-white text-xs font-bold px-3 py-1.5 rounded-md hover:brightness-110 active:scale-95 transition-all shadow-md cursor-pointer tracking-wider"
        >
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          AI ASSISTANT
        </button>

        <div className="h-5 w-[1px] bg-[#27272a] hidden sm:block"></div>

        {/* User Role Selector */}
        <div className="relative">
          <button
            id="role-select-btn"
            onClick={() => setShowRoleDropdown(!showRoleDropdown)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#18181b] border border-[#27272a] hover:border-[#3f3f46] transition-all cursor-pointer focus:outline-none"
          >
            <Shield className="w-4 h-4 text-[#6366f1]" />
            <div className="flex flex-col text-left">
              <span className="text-xs text-[#71717a] font-semibold uppercase tracking-wider leading-none">Role</span>
              <span className="text-sm text-white font-medium">{currentRole}</span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#a1a1aa] ml-1" />
          </button>

          {showRoleDropdown && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setShowRoleDropdown(false)}
              />
              <div className="absolute right-0 mt-2 w-48 bg-[#09090b] border border-[#27272a] rounded-lg shadow-xl py-1 z-50">
                <div className="px-3 py-1.5 text-xs font-semibold text-[#71717a] border-b border-[#27272a] uppercase tracking-wider">
                  Switch Active Role
                </div>
                {roles.map(role => (
                  <button
                    key={role}
                    onClick={() => {
                      onSelectRole(role);
                      setShowRoleDropdown(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-sm flex items-center justify-between transition-colors cursor-pointer ${
                      role === currentRole ? 'bg-[#18181b] text-[#6366f1] font-semibold' : 'text-[#a1a1aa] hover:bg-[#18181b] hover:text-white'
                    }`}
                  >
                    <span>{role}</span>
                    {role === currentRole && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#6366f1]" />
                    )}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Add Tenant Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm select-text">
          <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-6 w-full max-w-sm shadow-2xl relative">
            <h2 className="text-lg font-bold text-white mb-4">Register New Sweet Shop / Dairy</h2>
            <form onSubmit={handleCreateTenantSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Business Name</label>
                <input
                  type="text"
                  placeholder="e.g. Bikaner Sweets"
                  value={newTenantName}
                  onChange={(e) => setNewTenantName(e.target.value)}
                  className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                  autoFocus
                  required
                />
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg bg-transparent border border-[#27272a] text-[#a1a1aa] text-sm hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#6366f1] text-white font-medium text-sm hover:bg-[#4f46e5] cursor-pointer"
                >
                  Register Shop
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
