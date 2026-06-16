import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, Product, InventoryItem, ProductionLog, Customer, LedgerEntry, PaymentLog } from '../types';
import { Send, X, Bot, Sparkles, MessageSquare, AlertCircle, HelpCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface AIAssistantViewProps {
  isOpen: boolean;
  onClose: () => void;
  tenantName: string;
  activeRole: string;
  products: Product[];
  inventory: InventoryItem[];
  production: ProductionLog[];
  customers: Customer[];
  ledger: LedgerEntry[];
  payments: PaymentLog[];
}

export default function AIAssistantView({
  isOpen,
  onClose,
  tenantName,
  activeRole,
  products,
  inventory,
  production,
  customers,
  ledger,
  payments
}: AIAssistantViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init_msg',
      sender: 'assistant',
      text: `### Co-Pilot Ready 🟢\n\nWelcome to your MithasHQ AI Business Assistant for **${tenantName}** (access mode: *${activeRole}*).\n\nAsk me high-judgment operational or financial questions about your shop:\n- **"Which customer owes the most?"** (scans pending credits)\n- **"What should I produce tomorrow?"** (optimizes batch schedules)\n- **"Why did sales drop?"** (pinpoints bottlenecks)`,
      date: new Date().toLocaleTimeString()
    }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const queryAssistant = async (questionText: string) => {
    if (!questionText.trim() || isLoading) return;

    // Add user message to history
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text: questionText,
      date: new Date().toLocaleTimeString()
    };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    setInputVal('');

    // Serialize current tenant state to send as rich context
    const tenantContext = {
      tenantName,
      role: activeRole,
      products,
      inventory,
      production,
      customers,
      ledger,
      payments
    };

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: questionText, tenantContext })
      });

      if (!res.ok) {
        throw new Error('API server failed to respond');
      }

      const data = await res.json();
      const botMsg: ChatMessage = {
        id: `b_${Date.now()}`,
        sender: 'assistant',
        text: data.text || 'No response generated.',
        date: new Date().toLocaleTimeString()
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (e: any) {
      const botErrorMsg: ChatMessage = {
        id: `b_err_${Date.now()}`,
        sender: 'assistant',
        text: `### ⚠️ Connection Diagnostic Warning\n\nCould not reach the server-side API: \`${e.message || 'Unknown network error'}\`.\n\nPlease verify your environment and make sure the full-stack server is run via \`tsx server.ts\`.`,
        date: new Date().toLocaleTimeString()
      };
      setMessages(prev => [...prev, botErrorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputVal.trim()) {
      queryAssistant(inputVal.trim());
    }
  };

  if (!isOpen) return null;

  const suggestOptions = [
    { label: 'Owed Credits', query: 'Which customer owes the most?' },
    { label: 'Kitchen Recipe Planner', query: 'What should I produce tomorrow?' },
    { label: 'Revenue Diagnostics', query: 'Why did sales drop?' }
  ];

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[480px] bg-[#09090b] border-l border-[#27272a] shadow-2xl z-50 flex flex-col overflow-hidden select-text animate-slideIn">
      {/* Drawer Head */}
      <div className="h-14 border-b border-[#27272a] px-5 flex items-center justify-between shrink-0 select-none bg-[#09090b]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] flex items-center justify-center text-white">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs text-[#71717a] font-bold uppercase tracking-wider block leading-none">Operations Co-Pilot</span>
            <span className="text-sm font-bold text-white mt-1 block">MithasHQ AI Assistant</span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 text-[#71717a] hover:text-white hover:bg-[#18181b] rounded-lg cursor-pointer transition-all"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4" ref={scrollRef}>
        {messages.map((m) => {
          const isMe = m.sender === 'user';
          return (
            <div key={m.id} className={`flex gap-3 max-w-[85%] ${isMe ? 'ml-auto flex-row-reverse' : ''}`}>
              {!isMe && (
                <div className="w-8 h-8 rounded-full bg-[#18181b] border border-[#27272a] flex items-center justify-center shrink-0 self-start text-[#6366f1]">
                  <Sparkles className="w-4 h-4" />
                </div>
              )}
              <div className="space-y-1">
                <div 
                  className={`rounded-xl px-4 py-3 text-sm leading-relaxed prose prose-invert max-w-none ${
                    isMe 
                      ? 'bg-[#6366f1] text-white rounded-tr-none font-medium' 
                      : 'bg-[#18181b] border border-[#27272a]/60 text-[#fafafa] rounded-tl-none'
                  }`}
                >
                  <ReactMarkdown>{m.text}</ReactMarkdown>
                </div>
                <span className={`text-[9px] text-[#71717a] font-mono block ${isMe ? 'text-right' : ''}`}>
                  {m.date}
                </span>
              </div>
            </div>
          );
        })}
        {isLoading && (
          <div className="flex gap-3 max-w-[85%]">
            <div className="w-8 h-8 rounded-full bg-[#18181b] border border-[#27272a] flex items-center justify-center shrink-0 text-[#6366f1]">
              <Sparkles className="w-4 h-4 animate-spin" />
            </div>
            <div className="bg-[#18181b] border border-[#27272a]/60 rounded-xl rounded-tl-none px-4 py-3 text-sm text-[#71717a] flex items-center gap-2">
              <span className="w-2 h-2 bg-[#6366f1] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-[#6366f1] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-[#6366f1] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              <span>Analyzing ledger records...</span>
            </div>
          </div>
        )}
      </div>

      {/* Suggested Input Shortcuts (Select-none) */}
      <div className="px-5 py-3 border-t border-[#27272a]/60 select-none shrink-0 bg-[#09090b]/40">
        <span className="text-[10px] text-[#71717a] font-bold uppercase tracking-wider block mb-2">
          Ask standard queries
        </span>
        <div className="flex flex-wrap gap-2">
          {suggestOptions.map((opt, i) => (
            <button
              key={i}
              onClick={() => queryAssistant(opt.query)}
              className="text-xs bg-[#18181b] border border-[#27272a] text-[#a1a1aa] hover:text-white hover:border-[#6366f1] px-2.5 py-1.5 rounded-lg transition-all text-left cursor-pointer font-medium"
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input Pad */}
      <div className="p-4 border-t border-[#27272a] bg-[#09090b] shrink-0 select-none">
        <form onSubmit={handleSendSubmit} className="flex gap-2 relative">
          <input
            type="text"
            disabled={isLoading}
            placeholder="Type business query (e.g. Which customer owes...)"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="w-full bg-[#18181b] border border-[#27272a] rounded-xl pl-4 pr-12 py-3 text-sm text-white placeholder-[#71717a] focus:outline-none focus:border-[#6366f1] disabled:opacity-50"
            required
          />
          <button
            type="submit"
            disabled={isLoading}
            className="absolute right-2 top-2 w-8 h-8 rounded-lg bg-[#6366f1] text-white hover:bg-[#4f46e5] flex items-center justify-center cursor-pointer transition-all disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
