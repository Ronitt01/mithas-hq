import React, { useEffect, useState } from 'react';
import { 
  LayoutDashboard, 
  Tag, 
  Package, 
  CookingPot, 
  BookOpen, 
  Users, 
  Wifi, 
  WifiOff, 
  Database,
  Download
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  allowedTabs: string[];
}

export default function Sidebar({ activeTab, setActiveTab, allowedTabs }: SidebarProps) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log(`User response to install prompt: ${outcome}`);
      setDeferredPrompt(null);
      setIsInstallable(false);
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Product Manager', icon: Tag },
    { id: 'inventory', label: 'Inventory Health', icon: Package },
    { id: 'production', label: 'Production Logs', icon: CookingPot },
    { id: 'ledger', label: 'Bulk Ledger', icon: BookOpen },
    { id: 'crm', label: 'Customer CRM', icon: Users },
  ];

  return (
    <aside className="w-60 bg-[#09090b] border-r border-[#27272a] flex flex-col shrink-0 select-none">
      <div className="flex-1 py-4 flex flex-col gap-1 overflow-y-auto">
        {menuItems.map(item => {
          const isAllowed = allowedTabs.includes(item.id);
          const Icon = item.icon;

          if (!isAllowed) {
            return (
              <div
                key={item.id}
                className="flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg text-[#3f3f46] text-sm font-medium cursor-not-allowed opacity-50 relative group"
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
                <span className="absolute right-3 px-1.5 py-0.5 text-[9px] font-semibold bg-[#27272a] text-[#a1a1aa] rounded uppercase tracking-wider">
                  Locked
                </span>
              </div>
            );
          }

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg text-sm transition-all cursor-pointer text-left ${
                activeTab === item.id 
                  ? 'bg-[#18181b] text-white font-medium shadow-sm' 
                  : 'text-[#a1a1aa] hover:bg-[#18181b] hover:text-[#fafafa]'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 transition-colors ${activeTab === item.id ? 'text-[#6366f1]' : 'text-[#a1a1aa]'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* PWA & System Integrity Panel */}
      <div className="p-4 border-t border-[#27272a] space-y-3 shrink-0 bg-[#09090b]">
        {/* PWA Download Banner */}
        {isInstallable && (
          <button
            onClick={handleInstallClick}
            className="w-full flex items-center justify-center gap-2 bg-[#18181b] border border-[#27272a] text-white text-xs font-semibold py-2 px-3 rounded-lg hover:border-[#6366f1] transition-all duration-200 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#6366f1]" />
            Install Applet (PWA)
          </button>
        )}

        {/* Database Connectivity and Network Metrics */}
        <div className="bg-[#18181b] p-3 rounded-lg border border-[#27272a]/50">
          <div className="text-[10px] text-[#71717a] font-bold uppercase tracking-wider mb-2">
            System Infrastructure
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-[#a1a1aa]">
              <Database className="w-3.5 h-3.5 text-emerald-500" />
              <span className="font-medium text-white">Supabase Connected</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#a1a1aa]">
              {isOnline ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Network: <strong className="text-emerald-500 font-medium">Online</strong></span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-red-500" />
                  <span>Network: <strong className="text-red-500 font-medium">Offline</strong></span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
