'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Minus, 
  TrendingUp, 
  ShieldAlert, 
  Calendar, 
  User, 
  Building,
  CheckCircle2, 
  Loader2, 
  CornerDownLeft, 
  Search,
  IndianRupee,
  AlertCircle,
  Clock,
  Sparkles,
  ArrowUpRight,
  Calculator,
  UserCheck2,
  Lock,
  LockOpen
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';

// Global Interfaces matching types.ts & Prisma schema
interface Product {
  id: string;
  name: string;
  category: string;
  unit: string;
  costPrice: number;
  sellingPrice: number;
  stock: number;
}

interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  reorderLevel: number;
  expiryDate?: string;
}

interface ProductionLog {
  id: string;
  productId: string;
  productName: string;
  plannedQty: number;
  actualQty: number;
  unit: string;
  productionCost: number;
  productionDate: string;
  category: string;
  status: string; // "Planned" | "Cooking" | "Setting" | "Done"
}

interface Customer {
  id: string;
  restaurantName: string;
  contactPerson: string;
  phone: string;
  address: string;
  gst: string;
  creditLimit: number;
  creditDays: number;
}

interface LedgerEntry {
  id: string;
  customerId: string;
  customerName: string;
  itemName: string;
  quantity: number;
  unit: string;
  rate: number;
  amount: number;
  outstandingAmount: number;
  date: string;
  paymentStatus: string; // "Paid" | "Unpaid" | "Partial"
}

interface PaymentLog {
  id: string;
  ledgerEntryId: string;
  customerName: string;
  amount: number;
  paymentMethod: string;
  date: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  date: string;
}

export default function DashboardPage() {
  const searchParams = useSearchParams();
  const activeTab = searchParams.get('tab') || 'catalog';

  // 1. Live States
  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [production, setProduction] = useState<ProductionLog[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [payments, setPayments] = useState<PaymentLog[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [errorHeader, setErrorHeader] = useState<string | null>(null);

  // 2. Chat Co-pilot states
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: '### MithasHQ Co-Pilot Active 🟢\n\nI am grounded securely in your active database tables.\n\nAsk me specific business questions like:\n- **"Which customer owes the most?"** to trace pending credits\n- **"What should I produce tomorrow?"** to optimize kitchen stock\n- **"Why did sales drop?"** to diagnose payment cycles',
      date: new Date().toLocaleTimeString(),
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // 3. User forms state toggles
  const [showProductForm, setShowProductForm] = useState(false);
  const [showIngredientForm, setShowIngredientForm] = useState(false);
  const [showBatchForm, setShowBatchForm] = useState(false);
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [showDispatchForm, setShowDispatchForm] = useState(false);

  // 4. Specific payment collection modal helper state
  const [payingInvoice, setPayingInvoice] = useState<LedgerEntry | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('UPI');

  // 5. Specific batch completion state
  const [completingBatch, setCompletingBatch] = useState<ProductionLog | null>(null);
  const [completedQty, setCompletedQty] = useState('');

  // Form Fields
  const [fProdName, setFProdName] = useState('');
  const [fProdCategory, setFProdCategory] = useState('Sweet Production');
  const [fProdUnit, setFProdUnit] = useState('kg');
  const [fProdCost, setFProdCost] = useState('');
  const [fProdSell, setFProdSell] = useState('');

  const [fIngName, setFIngName] = useState('');
  const [fIngCategory, setFIngCategory] = useState('Raw Material');
  const [fIngQty, setFIngQty] = useState('');
  const [fIngUnit, setFIngUnit] = useState('kg');
  const [fIngReorder, setFIngReorder] = useState('');
  const [fIngExpiry, setFIngExpiry] = useState('');

  const [fBatchProdId, setFBatchProdId] = useState('');
  const [fBatchQty, setFBatchQty] = useState('');
  const [fBatchCost, setFBatchCost] = useState('');

  const [fCustName, setFCustName] = useState('');
  const [fCustContact, setFCustContact] = useState('');
  const [fCustPhone, setFCustPhone] = useState('');
  const [fCustAddress, setFCustAddress] = useState('');
  const [fCustGst, setFCustGst] = useState('');
  const [fCustLimit, setFCustLimit] = useState('');
  const [fCustDays, setFCustDays] = useState('');

  const [fDispCustomerId, setFDispCustomerId] = useState('');
  const [fDispItemName, setFDispItemName] = useState('');
  const [fDispQty, setFDispQty] = useState('');
  const [fDispUnit, setFDispUnit] = useState('kg');
  const [fDispRate, setFDispRate] = useState('');

  // Fetch all databases
  const fetchData = async () => {
    try {
      setErrorHeader(null);
      const [pRes, iRes, prRes, cRes, lRes, payRes] = await Promise.all([
        fetch('/api/data?resource=products'),
        fetch('/api/data?resource=inventory'),
        fetch('/api/data?resource=production'),
        fetch('/api/data?resource=customers'),
        fetch('/api/data?resource=ledger'),
        fetch('/api/data?resource=payments')
      ]);

      if (!pRes.ok || !iRes.ok || !prRes.ok || !cRes.ok || !lRes.ok) {
        throw new Error('Some tenant databases failed to load. Try logging back in.');
      }

      setProducts(await pRes.json());
      setInventory(await iRes.json());
      setProduction(await prRes.json());
      setCustomers(await cRes.json());
      setLedger(await lRes.json());
      setPayments(await payRes.json());
    } catch (err: any) {
      setErrorHeader(err.message || 'Error occurred querying tenant space.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  // Submit Operations
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fProdName || !fProdCost || !fProdSell) return;

    try {
      const resp = await fetch('/api/data?resource=products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fProdName,
          category: fProdCategory,
          unit: fProdUnit,
          costPrice: Number(fProdCost),
          sellingPrice: Number(fProdSell),
          stock: 0
        })
      });

      if (!resp.ok) {
        const errorData = await resp.json();
        throw new Error(errorData.error || 'Failed to sync product.');
      }

      setFProdName('');
      setFProdCost('');
      setFProdSell('');
      setShowProductForm(false);
      fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAddIngredient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fIngName || !fIngQty || !fIngReorder) return;

    try {
      const resp = await fetch('/api/data?resource=inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fIngName,
          category: fIngCategory,
          quantity: Number(fIngQty),
          unit: fIngUnit,
          reorderLevel: Number(fIngReorder),
          expiryDate: fIngExpiry || undefined
        })
      });

      if (!resp.ok) throw new Error('Could not add raw material ingredient.');

      setFIngName('');
      setFIngQty('');
      setFIngReorder('');
      setFIngExpiry('');
      setShowIngredientForm(false);
      fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAddBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fBatchProdId || !fBatchQty || !fBatchCost) return;

    const matchedProd = products.find(p => p.id === fBatchProdId);
    if (!matchedProd) return;

    try {
      const resp = await fetch('/api/data?resource=production', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: fBatchProdId,
          productName: matchedProd.name,
          plannedQty: Number(fBatchQty),
          category: matchedProd.category,
          productionCost: Number(fBatchCost),
          productionDate: new Date().toISOString().split('T')[0]
        })
      });

      if (!resp.ok) throw new Error('Could not start recipe run.');

      setFBatchProdId('');
      setFBatchQty('');
      setFBatchCost('');
      setShowBatchForm(false);
      fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fCustName || !fCustContact || !fCustPhone) return;

    try {
      const resp = await fetch('/api/data?resource=customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurantName: fCustName,
          contactPerson: fCustContact,
          phone: fCustPhone,
          address: fCustAddress || 'N/A',
          gst: fCustGst || 'NOT_DECLARED',
          creditLimit: Number(fCustLimit || 150000),
          creditDays: Number(fCustDays || 30)
        })
      });

      if (!resp.ok) throw new Error('Could not seed CRM customer.');

      setFCustName('');
      setFCustContact('');
      setFCustPhone('');
      setFCustAddress('');
      setFCustGst('');
      setFCustLimit('');
      setFCustDays('');
      setShowCustomerForm(false);
      fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAddDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fDispCustomerId || !fDispItemName || !fDispQty || !fDispRate) return;

    try {
      const resp = await fetch('/api/data?resource=ledger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: fDispCustomerId,
          itemName: fDispItemName,
          quantity: Number(fDispQty),
          unit: fDispUnit,
          rate: Number(fDispRate),
          date: new Date().toISOString().split('T')[0]
        })
      });

      if (!resp.ok) throw new Error('Outward dispatch rejected by server.');

      setFDispCustomerId('');
      setFDispItemName('');
      setFDispQty('');
      setFDispRate('');
      setShowDispatchForm(false);
      fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleCompleteBatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!completingBatch || !completedQty) return;

    try {
      const resp = await fetch('/api/data?resource=production', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: completingBatch.id,
          status: 'Done',
          actualQty: Number(completedQty)
        })
      });

      if (!resp.ok) throw new Error('Could not submit batch completion report.');

      setCompletingBatch(null);
      setCompletedQty('');
      fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleCollectPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingInvoice || !payAmount) return;

    try {
      const resp = await fetch('/api/data?resource=ledger', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: payingInvoice.id,
          amountPaid: Number(payAmount),
          paymentMethod: payMethod,
          date: new Date().toISOString().split('T')[0]
        })
      });

      if (!resp.ok) throw new Error('Payment post rejected.');

      setPayingInvoice(null);
      setPayAmount('');
      fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Co-Pilot Chat triggers
  const handleChatSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg: ChatMessage = {
      id: `chat_${Date.now()}`,
      sender: 'user',
      text: chatInput,
      date: new Date().toLocaleTimeString()
    };

    setChatMessages((prev) => [...prev, userMsg]);
    const targetQ = chatInput;
    setChatInput('');
    setChatLoading(true);

    try {
      const resp = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: targetQ })
      });

      const data = await resp.json();
      
      const aiMsg: ChatMessage = {
        id: `chat_${Date.now()}_ai`,
        sender: 'assistant',
        text: data.text || 'I analyzed the active matrices but could not compile a advice.',
        date: new Date().toLocaleTimeString()
      };
      setChatMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `chat_err_${Date.now()}`,
        sender: 'assistant',
        text: '### Error Connecting with Gemini Brain\n\nEnsure your network is steady or check credentials. Fallback recommendations are temporarily offline.',
        date: new Date().toLocaleTimeString()
      };
      setChatMessages((prev) => [...prev, errorMsg]);
    } finally {
      setChatLoading(false);
    }
  };

  // Metrics Calcs
  const getLowStockCount = () => inventory.filter(i => i.quantity <= i.reorderLevel).length;
  const getUnpaidInvoiceSum = () => ledger.reduce((acc, current) => acc + current.outstandingAmount, 0);

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center py-24 select-none">
        <Loader2 className="w-10 h-10 text-amber-500 animate-spin mb-4" />
        <p className="text-zinc-400 font-mono text-xs">COMMUNICATING WITH TENANT SPACE...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 animate-fadeIn space-y-6">
      
      {/* 0. Header warning block */}
      {errorHeader && (
        <div className="bg-red-950/40 border border-red-500/30 rounded-xl p-4 text-red-300 text-xs flex gap-2">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          <span>{errorHeader}</span>
        </div>
      )}

      {/* ======================= TAB 1: CATALOG & STOCK ======================= */}
      {activeTab === 'catalog' && (
        <div className="space-y-6 select-none">
          {/* Header Title */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
            <div>
              <span className="text-[10px] font-mono text-amber-500 uppercase tracking-widest bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">Unified Catalog Module</span>
              <h1 className="text-2xl font-black text-white mt-2">Finished Products & Raw Ingredients</h1>
              <p className="text-xs text-zinc-400 mt-1">
                Maintain sellable products and kitchen ingredients. Stock is adjusted dynamically when production batches complete or orders are shipped.
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowProductForm(!showProductForm)}
                className="flex items-center gap-1.5 bg-[#121215] border border-zinc-800 hover:border-zinc-700 text-zinc-200 hover:text-white px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all"
              >
                <Plus className="w-4 h-4 text-amber-500" /> Catalog Sweet
              </button>
              <button
                onClick={() => setShowIngredientForm(!showIngredientForm)}
                className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all shadow-md shadow-amber-500/5"
              >
                <Plus className="w-4 h-4 stroke-[2]" /> Raw Ingredient
              </button>
            </div>
          </div>

          {/* Core Analytics Card */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-[#121215] border border-zinc-800/80 rounded-xl p-4 flex items-start gap-3">
              <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500 border border-amber-500/20">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-mono text-zinc-500 block uppercase tracking-wider leading-none">Low Stock Warnings</span>
                <span className="text-2xl font-black text-white mt-1.5 block">{getLowStockCount()} Items Low</span>
                <p className="text-zinc-500 text-[10px] mt-1">Below critical reorder triggers.</p>
              </div>
            </div>

            <div className="bg-[#121215] border border-zinc-800/80 rounded-xl p-4 flex items-start gap-3">
              <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500 border border-emerald-500/25">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-mono text-zinc-500 block uppercase tracking-wider leading-none">Active Menu Items</span>
                <span className="text-2xl font-black text-white mt-1.5 block">{products.length} Products</span>
                <p className="text-zinc-500 text-[10px] mt-1">Available for wholesale dispatch log.</p>
              </div>
            </div>

            <div className="bg-[#121215] border border-zinc-800/80 rounded-xl p-4 flex items-start gap-3 sm:col-span-2 md:col-span-1">
              <div className="p-2 bg-zinc-500/15 rounded-lg text-amber-400 border border-zinc-800">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-mono text-zinc-500 block uppercase tracking-wider leading-none">Expirable Fresh Batches</span>
                <span className="text-2xl font-black text-white mt-1.5 block">
                  {inventory.filter(i => i.expiryDate).length} Under Check
                </span>
                <p className="text-zinc-500 text-[10px] mt-1">Critical food sanitation buffers.</p>
              </div>
            </div>
          </div>

          {/* Forms Section */}
          <AnimatePresence>
            {showProductForm && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleAddProduct}
                className="bg-[#121215] border border-zinc-800 p-5 rounded-xl space-y-4 overflow-hidden"
              >
                <h3 className="text-xs font-bold font-mono text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Plus className="w-4 h-4" /> Add Catalog Sweet Item
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-1">Product Name</label>
                    <input 
                      type="text" required value={fProdName} onChange={(e) => setFProdName(e.target.value)}
                      placeholder="e.g. Premium Kaju Katli"
                      className="w-full bg-[#18181b] border border-zinc-800 text-xs rounded px-2.5 py-1.5 text-zinc-200 focus:border-amber-500/40 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-1">Category</label>
                    <select
                      value={fProdCategory} onChange={(e) => setFProdCategory(e.target.value)}
                      className="w-full bg-[#18181b] border border-zinc-800 text-xs rounded px-2 py-1.5 text-zinc-200 focus:border-amber-500/40 outline-none"
                    >
                      <option value="Sweet Production">Sweets</option>
                      <option value="Milk Production">Pure Milk</option>
                      <option value="Paneer Production">Paneer Block</option>
                      <option value="Dahi Production">Thick Dahi</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-[#a1a1aa] uppercase tracking-widest mb-1">Cost Price (₹)</label>
                    <input 
                      type="number" required value={fProdCost} onChange={(e) => setFProdCost(e.target.value)}
                      placeholder="e.g. 400"
                      className="w-full bg-[#18181b] border border-[#27272a] text-xs rounded px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-[#a1a1aa] uppercase tracking-widest mb-1">Sell Price (₹)</label>
                    <input 
                      type="number" required value={fProdSell} onChange={(e) => setFProdSell(e.target.value)}
                      placeholder="e.g. 800"
                      className="w-full bg-[#18181b] border border-[#27272a] text-xs rounded px-2.5 py-1.5"
                    />
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <button type="button" onClick={() => setShowProductForm(false)} className="text-zinc-500 text-xs px-3 hover:text-zinc-300">Cancel</button>
                  <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-black text-xs font-semibold px-4 py-1.5 rounded cursor-pointer">Save Sweet</button>
                </div>
              </motion.form>
            )}

            {showIngredientForm && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleAddIngredient}
                className="bg-[#121215] border border-zinc-800 p-5 rounded-xl space-y-4 overflow-hidden"
              >
                <h3 className="text-xs font-bold font-mono text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Plus className="w-4 h-4" /> Add Raw Ingredient / Packaging Stock
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                  <div className="col-span-2">
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Ingredient Name</label>
                    <input 
                      type="text" required value={fIngName} onChange={(e) => setFIngName(e.target.value)}
                      placeholder="e.g. Desi Cow Ghee (Tins)"
                      className="w-full bg-[#18181b] border border-zinc-800 text-xs rounded px-2.5 py-1.5 text-zinc-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Type</label>
                    <select
                      value={fIngCategory} onChange={(e) => setFIngCategory(e.target.value)}
                      className="w-full bg-[#18181b] border border-zinc-800 text-xs rounded px-2 py-1.5 text-zinc-100"
                    >
                      <option value="Raw Material">Raw Material</option>
                      <option value="Packaging">Packaging</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Quantity</label>
                    <input 
                      type="number" required value={fIngQty} onChange={(e) => setFIngQty(e.target.value)}
                      placeholder="e.g. 50"
                      className="w-full bg-[#18181b] border border-[#27272a] text-xs rounded px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Unit</label>
                    <input 
                      type="text" required value={fIngUnit} onChange={(e) => setFIngUnit(e.target.value)}
                      placeholder="e.g. Litres / kg"
                      className="w-full bg-[#18181b] border border-[#27272a] text-xs rounded px-2.5 py-1.5 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Reorder Level</label>
                    <input 
                      type="number" required value={fIngReorder} onChange={(e) => setFIngReorder(e.target.value)}
                      placeholder="e.g. 10"
                      className="w-full bg-[#18181b] border border-[#27272a] text-xs rounded px-2.5 py-1.5"
                    />
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <button type="button" onClick={() => setShowIngredientForm(false)} className="text-zinc-500 text-xs px-3 hover:text-zinc-300">Cancel</button>
                  <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-black text-xs font-semibold px-4 py-1.5 rounded cursor-pointer">Register Ingredient</button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Grid Layout of products and raw ingredients */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* 1. Finished Products Stock list */}
            <div className="bg-[#0c0c0e]/95 border border-zinc-900 rounded-xl p-5 select-text">
              <h2 className="text-sm font-semibold font-mono text-[#a1a1aa] uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-amber-500 rounded-full" /> Catalog & Saleable Stocks
              </h2>
              <div className="space-y-3">
                {products.length === 0 ? (
                  <p className="text-xs text-zinc-500 font-mono italic text-center py-6">No catalog products registered yet.</p>
                ) : (
                  products.map((p) => {
                    const profitMargin = p.sellingPrice - p.costPrice;
                    const profitPercent = ((profitMargin / p.costPrice) * 100).toFixed(0);
                    return (
                      <div key={p.id} className="bg-[#121215]/50 border border-zinc-900 rounded-lg p-3.5 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{p.name}</p>
                          <span className="text-[9px] font-mono uppercase bg-zinc-900 border border-zinc-800 text-zinc-500 px-1.5 py-0.5 rounded mt-1.5 inline-block">{p.category}</span>
                          <div className="text-[10px] text-zinc-400 mt-2 flex gap-3">
                            <span>Cost: <strong className="text-zinc-200">₹{p.costPrice}</strong></span>
                            <span>Sell: <strong className="text-amber-400">₹{p.sellingPrice}</strong></span>
                            <span className="text-emerald-400 font-medium font-mono">{profitPercent}% markup</span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-[10px] font-mono text-zinc-500 block">AVAILABLE</span>
                          <span className="text-lg font-black text-white font-mono">{p.stock} <span className="text-xs text-zinc-400 font-normal">{p.unit}</span></span>
                          <span className={`text-[9px] block font-medium mt-1 uppercase font-mono ${p.stock > 10 ? 'text-emerald-500' : 'text-amber-500'}`}>
                            {p.stock > 10 ? 'Healthy' : 'Low stock'}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* 2. Raw Material Inventory list */}
            <div className="bg-[#0c0c0e]/95 border border-zinc-900 rounded-xl p-5 select-text">
              <h2 className="text-sm font-semibold font-mono text-[#a1a1aa] uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-amber-500 rounded-full" /> Raw Materials & Kitchen Supplies
              </h2>
              <div className="space-y-3">
                {inventory.length === 0 ? (
                  <p className="text-xs text-zinc-500 font-mono italic p-6 text-center">No raw ingredients tracked.</p>
                ) : (
                  inventory.map((item) => {
                    const isLow = item.quantity <= item.reorderLevel;
                    return (
                      <div key={item.id} className={`bg-[#121215]/50 border rounded-lg p-3.5 flex items-center justify-between gap-4 transition-all ${isLow ? 'border-amber-500/30' : 'border-zinc-900/60'}`}>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`w-1.5 h-1.5 rounded-full ${isLow ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`} />
                            <p className="text-xs font-bold text-white truncate">{item.name}</p>
                          </div>
                          <span className="text-[9px] font-mono uppercase bg-zinc-900 border border-zinc-800 text-zinc-500 px-1.5 py-0.5 rounded mt-1.5 inline-block">{item.category}</span>
                          <p className="text-[10px] text-zinc-400 mt-2 font-mono">
                            Reorder Trigger Limit: <strong className="text-zinc-200">{item.reorderLevel} {item.unit}</strong>
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-[10px] font-mono text-zinc-500 block">QUANTITY</span>
                          <span className={`text-lg font-black font-mono ${isLow ? 'text-amber-500' : 'text-zinc-200'}`}>{item.quantity} <span className="text-xs font-normal text-zinc-500">{item.unit}</span></span>
                          {isLow ? (
                            <span className="text-[9px] block text-amber-500 font-bold uppercase font-mono mt-1">⚠️ Run-out Risk</span>
                          ) : (
                            <span className="text-[9px] block text-emerald-500 font-medium uppercase font-mono mt-1">Sufficient</span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>
        </div>
      )}


      {/* ======================= TAB 2: KITCHEN & PRODUCTION ======================= */}
      {activeTab === 'production' && (
        <div className="space-y-6 select-none">
          {/* Header Title */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
            <div>
              <span className="text-[10px] font-mono text-amber-500 uppercase tracking-widest bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">Kitchen Dispatch Board</span>
              <h1 className="text-2xl font-black text-white mt-2">Active Production & Batch Queues</h1>
              <p className="text-xs text-zinc-400 mt-1">
                Schedule cooking batches for catalog sweets. Initiating a recipe automatically deducts raw milk and sugar from your kitchen supplies.
              </p>
            </div>

            <button
              onClick={() => setShowBatchForm(!showBatchForm)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all shadow-md shadow-amber-500/5"
            >
              <Plus className="w-4 h-4 stroke-[2]" /> Initiate Cooking Run
            </button>
          </div>

          {/* Form */}
          <AnimatePresence>
            {showBatchForm && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleAddBatch}
                className="bg-[#121215] border border-zinc-800 p-5 rounded-xl space-y-4 overflow-hidden"
              >
                <h3 className="text-xs font-bold font-mono text-amber-400 uppercase tracking-widest">
                  Configure Recipe Cooking Batch
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-1">Select Sweet Catalog Item</label>
                    <select
                      required value={fBatchProdId} onChange={(e) => setFBatchProdId(e.target.value)}
                      className="w-full bg-[#18181b] border border-zinc-800 text-xs rounded px-2.5 py-1.5 text-zinc-200 outline-none"
                    >
                      <option value="">-- Choose Product --</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name} (Unit: {p.unit})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-1">Target Quantity To Cook</label>
                    <input 
                      type="number" required value={fBatchQty} onChange={(e) => setFBatchQty(e.target.value)}
                      placeholder="e.g. 50"
                      className="w-full bg-[#18181b] border border-[#27272a] text-xs rounded px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-1">Batch Manufacturing Cost (₹)</label>
                    <input 
                      type="number" required value={fBatchCost} onChange={(e) => setFBatchCost(e.target.value)}
                      placeholder="e.g. 15000"
                      className="w-full bg-[#18181b] border border-[#27272a] text-xs rounded px-2.5 py-1.5"
                    />
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <button type="button" onClick={() => setShowBatchForm(false)} className="text-zinc-500 text-xs px-3 hover:text-zinc-300">Cancel</button>
                  <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-black text-xs font-semibold px-4 py-1.5 rounded cursor-pointer">Initiate Batch</button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Cooking Batches Grid */}
          <div className="bg-[#0c0c0e]/95 border border-zinc-900 rounded-xl p-5 select-text">
            <h2 className="text-sm font-semibold font-mono text-[#a1a1aa] uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-amber-500 rounded-full" /> Active Manufacturing Work Queue
            </h2>
            
            <div className="space-y-4">
              {production.length === 0 ? (
                <p className="text-xs text-zinc-500 font-mono italic text-center py-12">No recipes are boiling in the kitchen right now.</p>
              ) : (
                production.map((run) => {
                  return (
                    <div key={run.id} className="bg-[#121215]/40 border border-zinc-900 rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-white">{run.productName}</span>
                          <span className={`text-[8px] tracking-wider uppercase px-1.5 py-0.5 rounded border font-mono ${
                            run.status === 'Done' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' :
                            run.status === 'Cooking' ? 'bg-amber-500/10 text-amber-300 border-amber-500/20' :
                            'bg-blue-500/10 text-blue-300 border-blue-500/20'
                          }`}>
                            {run.status}
                          </span>
                        </div>
                        <div className="text-[10px] text-zinc-400 mt-2 flex flex-wrap gap-x-4 gap-y-1">
                          <span>Date: <strong className="text-zinc-200">{run.productionDate}</strong></span>
                          <span>Planned: <strong className="text-zinc-200">{run.plannedQty} {run.unit}</strong></span>
                          {run.status === 'Done' && (
                            <span className="text-emerald-400">Yielded: <strong>{run.actualQty} {run.unit}</strong></span>
                          )}
                          <span>Total Batch Budget: <strong className="text-zinc-200">₹{run.productionCost}</strong></span>
                        </div>
                      </div>

                      {run.status !== 'Done' ? (
                        <button
                          onClick={() => {
                            setCompletingBatch(run);
                            setCompletedQty(String(run.plannedQty));
                          }}
                          className="bg-[#18181b] hover:bg-[#1e1e23] border border-zinc-800 hover:border-zinc-700 text-amber-400 text-xs py-1.5 px-3 rounded-lg flex items-center gap-1 cursor-pointer transition-all self-start md:self-auto shadow-sm"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Submit Yield Report
                        </button>
                      ) : (
                        <div className="text-emerald-400 text-xs font-mono flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" /> Added to Store Stock
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Batch yield completion popup overlay */}
          <AnimatePresence>
            {completingBatch && (
              <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 select-none">
                <motion.form
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  onSubmit={handleCompleteBatchSubmit}
                  className="bg-[#121215] border border-zinc-800 p-6 rounded-xl max-w-sm w-full space-y-4"
                >
                  <h3 className="text-xs font-bold font-mono text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Report Final Manufacturing Yield
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Report the net cooking weight for <strong>{completingBatch.productName}</strong>. This adds the exact physical weight into your store’s active stock.
                  </p>

                  <div>
                    <label className="block text-[9px] font-mono text-zinc-400 uppercase tracking-widest mb-1.5">Final Yield Weight ({completingBatch.unit})</label>
                    <input 
                      type="number" required value={completedQty} onChange={(e) => setCompletedQty(e.target.value)}
                      className="w-full bg-[#18181b] border border-zinc-800 text-sm rounded px-3 py-1.5 focus:border-amber-500/40 outline-none"
                    />
                  </div>

                  <div className="flex gap-2 justify-end pt-2">
                    <button type="button" onClick={() => setCompletingBatch(null)} className="text-zinc-500 text-xs px-2 hover:text-zinc-300">Cancel</button>
                    <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-black text-xs font-semibold px-4 py-1.5 rounded cursor-pointer">Post Batch Completion</button>
                  </div>
                </motion.form>
              </div>
            )}
          </AnimatePresence>

        </div>
      )}


      {/* ======================= TAB 3: LEDGER & B2B CRM ======================= */}
      {activeTab === 'ledger' && (
        <div className="space-y-6 select-none">
          {/* Header Title */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
            <div>
              <span className="text-[10px] font-mono text-amber-500 uppercase tracking-widest bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">Supply Chain Ledger</span>
              <h1 className="text-2xl font-black text-white mt-2">B2B CRM Customers & Receivables</h1>
              <p className="text-xs text-zinc-400 mt-1">
                Manage banquet/restaurant partnerships, post sweet supply orders, track outstanding invoice ledgers, and trigger credit line checks.
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowCustomerForm(!showCustomerForm)}
                className="flex items-center gap-1.5 bg-[#121215] border border-zinc-800 hover:border-zinc-700 text-zinc-200 hover:text-white px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all"
              >
                <Plus className="w-4 h-4 text-amber-500" /> Register Partner
              </button>
              <button
                onClick={() => setShowDispatchForm(!showDispatchForm)}
                className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all shadow-md shadow-amber-500/5"
              >
                <Plus className="w-4 h-4 stroke-[2]" /> Record Outward Supply
              </button>
            </div>
          </div>

          {/* CRM Alerts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#121215] border border-zinc-800/80 rounded-xl p-4 flex items-start gap-3">
              <div className="p-2 bg-red-500/10 rounded-lg text-amber-500 border border-amber-500/20">
                <IndianRupee className="w-5 h-5 text-amber-500 shrink-0" />
              </div>
              <div>
                <span className="text-xs font-mono text-zinc-500 block uppercase tracking-wider leading-none">Total Outstanding Receivables</span>
                <span className="text-2xl font-black text-white mt-1.5 block">₹{getUnpaidInvoiceSum().toLocaleString('en-IN')}</span>
                <p className="text-zinc-500 text-[10px] mt-1">Total credit locked under restaurant buyer accounts.</p>
              </div>
            </div>

            <div className="bg-[#121215] border border-zinc-800/80 rounded-xl p-4 flex items-start gap-3">
              <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500 border border-emerald-500/25">
                <UserCheck2 className="w-5 h-5 text-emerald-400 shrink-0" />
              </div>
              <div>
                <span className="text-xs font-mono text-zinc-500 block uppercase tracking-wider leading-none">Credit Limit Violators</span>
                <span className="text-2xl font-black text-white mt-1.5 block">
                  {customers.filter(c => {
                    const dues = ledger.filter(l => l.customerId === c.id && l.paymentStatus !== 'Paid').reduce((acc, current) => acc + current.outstandingAmount, 0);
                    return dues > c.creditLimit;
                  }).length} Accounts Blocked
                </span>
                <p className="text-zinc-500 text-[10px] mt-1">Clients who breached safe credit guidelines.</p>
              </div>
            </div>
          </div>

          {/* CRM customer addition Form */}
          <AnimatePresence>
            {showCustomerForm && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleAddCustomer}
                className="bg-[#121215] border border-zinc-800 p-5 rounded-xl space-y-4 overflow-hidden"
              >
                <h3 className="text-xs font-bold font-mono text-amber-400 uppercase tracking-widest">
                  Configure CRM B2B Wholesale Customer Account
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-1">Company/Restaurant Name</label>
                    <input 
                      type="text" required value={fCustName} onChange={(e) => setFCustName(e.target.value)}
                      placeholder="e.g. Radisson Blu Banquets"
                      className="w-full bg-[#18181b] border border-zinc-800 text-xs rounded px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-1">Contact Person</label>
                    <input 
                      type="text" required value={fCustContact} onChange={(e) => setFCustContact(e.target.value)}
                      placeholder="e.g. Vijay Verma"
                      className="w-full bg-[#18181b] border border-zinc-800 text-xs rounded px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-1">Contact Phone</label>
                    <input 
                      type="text" required value={fCustPhone} onChange={(e) => setFCustPhone(e.target.value)}
                      placeholder="e.g. +91 99999 88888"
                      className="w-full bg-[#18181b] border border-zinc-800 text-xs rounded px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-1">GST Number</label>
                    <input 
                      type="text" value={fCustGst} onChange={(e) => setFCustGst(e.target.value)}
                      placeholder="e.g. 07AAAAA"
                      className="w-full bg-[#18181b] border border-[#27272a] text-xs rounded px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-1">Credit Limit (₹)</label>
                    <input 
                      type="number" value={fCustLimit} onChange={(e) => setFCustLimit(e.target.value)}
                      placeholder="e.g. 150000"
                      className="w-full bg-[#18181b] border border-[#27272a] text-xs rounded px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-1">Allowed Credit Days (Days)</label>
                    <input 
                      type="number" value={fCustDays} onChange={(e) => setFCustDays(e.target.value)}
                      placeholder="e.g. 30"
                      className="w-full bg-[#18181b] border border-[#27272a] text-xs rounded px-2.5 py-1.5"
                    />
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <button type="button" onClick={() => setShowCustomerForm(false)} className="text-zinc-500 text-xs px-3 hover:text-zinc-300">Cancel</button>
                  <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-black text-xs font-semibold px-4 py-1.5 rounded cursor-pointer animate-pulse">Save CRM Partnership</button>
                </div>
              </motion.form>
            )}

            {showDispatchForm && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleAddDispatch}
                className="bg-[#121215] border border-zinc-800 p-5 rounded-xl space-y-4 overflow-hidden"
              >
                <h3 className="text-xs font-bold font-mono text-amber-400 uppercase tracking-widest">
                  Log Outward Sweet Supply Order (B2B Wholesale)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-1">Partner Restaurant/Caterer</label>
                    <select
                      required value={fDispCustomerId} onChange={(e) => setFDispCustomerId(e.target.value)}
                      className="w-full bg-[#18181b] border border-zinc-800 text-xs rounded px-2.5 py-1.5 text-zinc-200"
                    >
                      <option value="">-- Select Client --</option>
                      {customers.map(c => {
                        const dues = ledger.filter(l => l.customerId === c.id && l.paymentStatus !== 'Paid').reduce((acc, current) => acc + current.outstandingAmount, 0);
                        const isBreached = dues > c.creditLimit;
                        return (
                          <option key={c.id} value={c.id}>
                            {c.restaurantName} {isBreached ? '⚠️ (Credit Breached!)' : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-1">Item Dispatched</label>
                    <select
                      required value={fDispItemName} onChange={(e) => setFDispItemName(e.target.value)}
                      className="w-full bg-[#18181b] border border-zinc-800 text-xs rounded px-2.5 py-1.5 text-zinc-200 shadow-xs"
                    >
                      <option value="">-- Select Catalog Item --</option>
                      {products.map(p => (
                        <option key={p.id} value={p.name}>{p.name} (In-stock: {p.stock} {p.unit})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-1">Dispatched Weight</label>
                    <input 
                      type="number" required value={fDispQty} onChange={(e) => setFDispQty(e.target.value)}
                      placeholder="e.g. 40"
                      className="w-full bg-[#18181b] border border-zinc-800 text-xs rounded px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-1">Agreed Price Rate per Unit (₹)</label>
                    <input 
                      type="number" required value={fDispRate} onChange={(e) => setFDispRate(e.target.value)}
                      placeholder="e.g. 850"
                      className="w-full bg-[#18181b] border border-zinc-800 text-xs rounded px-2.5 py-1.5"
                    />
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <button type="button" onClick={() => setShowDispatchForm(false)} className="text-zinc-500 text-xs px-3 hover:text-zinc-300">Cancel</button>
                  <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-black text-xs font-semibold px-4 py-1.5 rounded cursor-pointer">Dispatch & Invoice</button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Ledger Table lists */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left side: Invoices Outstanding list */}
            <div className="lg:col-span-2 bg-[#0c0c0e]/95 border border-zinc-900 rounded-xl p-5 select-text">
              <h2 className="text-sm font-semibold font-mono text-[#a1a1aa] uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-amber-500 rounded-full" /> Receivables Ledger Book (Dispatches)
              </h2>

              <div className="space-y-3">
                {ledger.length === 0 ? (
                  <p className="text-xs text-zinc-500 font-mono italic text-center py-6">No historical invoices generated.</p>
                ) : (
                  ledger.map((item) => {
                    return (
                      <div key={item.id} className="bg-[#121215]/50 border border-zinc-900 rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white leading-tight">{item.customerName}</p>
                          <p className="text-[10px] text-zinc-400 mt-1.5">{item.itemName} — <strong className="text-zinc-300">{item.quantity} {item.unit}</strong> @ ₹{item.rate}</p>
                          <span className="text-[8px] font-mono text-zinc-500 block mt-2">DATE: {item.date}</span>
                        </div>

                        <div className="text-left sm:text-right shrink-0">
                          <span className="text-[9px] font-mono text-zinc-500 block">TOTAL VALUE: <span className="font-bold text-zinc-300">₹{item.amount}</span></span>
                          <span className="text-sm font-black text-white font-mono block mt-1">₹{item.outstandingAmount} <span className="text-[10px] font-normal text-zinc-500">Unpaid</span></span>
                          
                          <div className="flex items-center gap-2 mt-2 justify-start sm:justify-end">
                            <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded border ${
                              item.paymentStatus === 'Paid' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' :
                              item.paymentStatus === 'Partial' ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' :
                              'bg-red-500/10 text-red-300 border-red-500/20'
                            }`}>
                              {item.paymentStatus}
                            </span>

                            {item.outstandingAmount > 0 && (
                              <button
                                onClick={() => {
                                  setPayingInvoice(item);
                                  setPayAmount(String(item.outstandingAmount));
                                }}
                                className="bg-[#18181b] hover:bg-zinc-800 text-[10px] px-2 py-0.5 rounded border border-zinc-800 text-amber-400 cursor-pointer"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right side: Partner profiles */}
            <div className="bg-[#0c0c0e]/95 border border-zinc-900 rounded-xl p-5 select-text">
              <h2 className="text-sm font-semibold font-mono text-[#a1a1aa] uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-amber-500 rounded-full" /> Registered Restaurant Partners
              </h2>
              
              <div className="space-y-3">
                {customers.length === 0 ? (
                  <p className="text-xs text-zinc-500 font-mono italic text-center p-6">No premium business accounts.</p>
                ) : (
                  customers.map((c) => {
                    const totalCustomerDues = ledger
                      .filter(l => l.customerId === c.id && l.paymentStatus !== 'Paid')
                      .reduce((acc, current) => acc + current.outstandingAmount, 0);

                    const breached = totalCustomerDues > c.creditLimit;

                    return (
                      <div key={c.id} className={`bg-[#121215]/50 border rounded-lg p-3.5 space-y-2 transition-all ${breached ? 'border-red-500/30 bg-red-950/5' : 'border-zinc-900'}`}>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-white truncate leading-tight">{c.restaurantName}</p>
                            <p className="text-[10px] text-zinc-400 mt-1">Con: {c.contactPerson} / {c.phone}</p>
                          </div>
                          {breached ? (
                            <Lock className="w-4 h-4 text-red-400 shrink-0" />
                          ) : (
                            <LockOpen className="w-4 h-4 text-emerald-400 shrink-0" />
                          )}
                        </div>

                        <div className="border-t border-zinc-900/60 pt-2 flex justify-between items-center text-[10px]">
                          <div>
                            <span className="text-zinc-500">Credit Limit</span>
                            <p className="text-zinc-200 font-mono">₹{c.creditLimit.toLocaleString('en-IN')}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-zinc-500">Current Balance</span>
                            <p className={`font-mono font-bold ${breached ? 'text-red-400' : 'text-zinc-300'}`}>₹{totalCustomerDues.toLocaleString('en-IN')}</p>
                          </div>
                        </div>

                        {breached && (
                          <div className="bg-red-950/20 border border-red-500/20 rounded p-1.5 text-[9px] text-red-300 leading-normal">
                            🚫 <strong>Dispatch Hold Triggered</strong>: Outward dispatches blocked until pending balances are paid.
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>

          {/* Payment collection modal popup */}
          <AnimatePresence>
            {payingInvoice && (
              <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 select-none">
                <motion.form
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  onSubmit={handleCollectPaymentSubmit}
                  className="bg-[#121215] border border-zinc-800 p-6 rounded-xl max-w-sm w-full space-y-4"
                >
                  <h3 className="text-xs font-bold font-mono text-amber-400 uppercase tracking-widest flex items-center gap-1.5 animate-pulse">
                    <IndianRupee className="w-4 h-4" /> Clear Pending Outstanding credit
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Record client payment for invoice belonging to <strong>{payingInvoice.customerName}</strong>. Pending invoice balance is ₹{payingInvoice.outstandingAmount}.
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] font-mono text-zinc-400 uppercase mb-1.5">Payment Amount (₹)</label>
                      <input 
                        type="number" required value={payAmount} onChange={(e) => setPayAmount(e.target.value)}
                        className="w-full bg-[#18181b] border border-zinc-800 text-xs rounded px-3 py-1.5 text-zinc-100 outline-none focus:border-amber-500/40"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-mono text-zinc-400 uppercase mb-1.5">Payment Method</label>
                      <select
                        value={payMethod} onChange={(e) => setPayMethod(e.target.value)}
                        className="w-full bg-[#18181b] border border-zinc-800 text-xs rounded px-2.5 py-1.5 text-zinc-100 outline-none"
                      >
                        <option value="UPI">UPI Transfer</option>
                        <option value="Cash">Cash Receipt</option>
                        <option value="Bank Transfer">Bank NEFT/IMPS</option>
                        <option value="Cheque">Banker Cheque</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end pt-2">
                    <button type="button" onClick={() => setPayingInvoice(null)} className="text-zinc-500 text-xs px-2 hover:text-zinc-300">Cancel</button>
                    <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-black text-xs font-semibold px-4 py-1.5 rounded cursor-pointer">Post Collection</button>
                  </div>
                </motion.form>
              </div>
            )}
          </AnimatePresence>

        </div>
      )}


      {/* ======================= TAB 4: MITHASHQ AI ADVISOR ======================= */}
      {activeTab === 'ai' && (
        <div className="flex-1 min-h-0 bg-[#0c0c0e]/95 border border-zinc-900 rounded-xl p-5 flex flex-col h-full">
          {/* Header Title */}
          <div className="flex items-center gap-3 border-b border-zinc-900/60 pb-4 mb-4 select-none">
            <div className="w-10 h-10 bg-gradient-to-tr from-amber-500 to-amber-600 rounded-xl flex items-center justify-center border border-amber-400/20 shadow-md shadow-amber-500/5">
              <Sparkles className="w-5 h-5 text-black animate-pulse" />
            </div>
            <div>
              <span className="text-[9px] font-mono text-amber-500 uppercase tracking-widest leading-none block">AI-Powered CFO Engine</span>
              <h2 className="text-base font-bold text-white mt-1">MithasHQ Autonomous Advisor</h2>
              <p className="text-[10px] text-zinc-500 font-sans mt-0.5">Dual-grounded on current databases & Gemini Flash models.</p>
            </div>
          </div>

          {/* Chat log block */}
          <div className="flex-1 min-h-0 overflow-y-auto space-y-4 pr-1 p-2 select-text styled-scrollbar">
            {chatMessages.map((msg) => {
              const isAi = msg.sender === 'assistant';
              return (
                <div key={msg.id} className={`flex gap-3 max-w-3xl ${isAi ? '' : 'ml-auto flex-row-reverse'}`}>
                  <div className={`p-2 rounded-full h-8 w-8 flex items-center justify-center shrink-0 border ${
                    isAi ? 'bg-amber-500/10 border-amber-500/30 text-amber-500' : 'bg-zinc-800 border-zinc-700 text-zinc-300'
                  }`}>
                    {isAi ? <Sparkles className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>
                  <div className={`rounded-xl px-4 py-3 text-xs leading-relaxed max-w-full overflow-x-auto ${
                    isAi ? 'bg-[#121215] border border-zinc-900 text-zinc-300' : 'bg-amber-500/10 border border-amber-500/20 text-zinc-100'
                  }`}>
                    <div className="markdown-body">
                      <ReactMarkdown>{msg.text}</ReactMarkdown>
                    </div>
                    <span className="text-[8px] font-mono text-zinc-600 mt-2 block h-2">{msg.date}</span>
                  </div>
                </div>
              );
            })}

            {chatLoading && (
              <div className="flex gap-3 max-w-lg">
                <div className="p-2 rounded-full h-8 w-8 bg-amber-500/10 border border-amber-500/30 text-amber-500 animate-spin flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="bg-[#121215] border border-zinc-900 rounded-xl px-4 py-3 text-xs text-zinc-400 font-mono flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" /> Grounding current catalog & supplies state with Gemini Consultant...
                </div>
              </div>
            )}
          </div>

          {/* Prompt Suggestion box */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2 select-none border-t border-zinc-900 pt-4 pb-2">
            <button
              onClick={() => setChatInput('Which restaurant customer owes the most in outstanding credits?')}
              className="bg-[#121215]/40 hover:bg-[#121215]/80 border border-zinc-900 text-left px-3 py-2 rounded-lg text-[10px] text-zinc-400 cursor-pointer hover:border-zinc-800 transition-all font-mono"
            >
              Analyze Debtors: "Which customer owes the most?"
            </button>
            <button
              onClick={() => setChatInput('What should I produce tomorrow based on outstanding catalog demand and raw milk stock levels?')}
              className="bg-[#121215]/40 hover:bg-[#121215]/80 border border-zinc-900 text-left px-3 py-2 rounded-lg text-[10px] text-zinc-400 cursor-pointer hover:border-zinc-800 transition-all font-mono"
            >
              Recipe Planner: "What should I produce tomorrow?"
            </button>
            <button
              onClick={() => setChatInput('What is our current balance sheet diagnosis and why did sales drop last month?')}
              className="bg-[#121215]/40 hover:bg-[#121215]/80 border border-zinc-900 text-left px-3 py-2 rounded-lg text-[10px] text-zinc-400 cursor-pointer hover:border-zinc-800 transition-all font-mono"
            >
              Cash Diagnostics: "Why did sales drop?"
            </button>
          </div>

          {/* Form input */}
          <form onSubmit={handleChatSend} className="flex gap-2 select-none">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask our autonomous CFO partner anything..."
              className="flex-1 bg-[#121215] border border-zinc-800 focus:border-amber-500/50 rounded-lg px-3 py-2 text-xs text-zinc-100 outline-none placeholder-zinc-600 transition-all"
            />
            <button
              id="assistant-chat-send"
              type="submit"
              disabled={chatLoading}
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black px-4 py-2 rounded-lg text-xs font-bold font-mono flex items-center gap-1 cursor-pointer shadow-md transition-all disabled:opacity-50"
            >
              Consult <CornerDownLeft className="w-3.5 h-3.5 ml-0.5 shrink-0" />
            </button>
          </form>
        </div>
      )}

    </div>
  );
}
