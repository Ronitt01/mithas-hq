import React, { useState } from 'react';
import { InventoryItem, UserRole } from '../types';
import { Package, Plus, Minus, AlertTriangle, Calendar, RefreshCcw } from 'lucide-react';

interface InventoryViewProps {
  inventory: InventoryItem[];
  currentRole: UserRole;
  onUpdateStock: (itemId: string, delta: number, type: 'In' | 'Out') => void;
  onAddInventoryItem: (item: Omit<InventoryItem, 'id' | 'tenantId'>) => void;
}

export default function InventoryView({
  inventory,
  currentRole,
  onUpdateStock,
  onAddInventoryItem
}: InventoryViewProps) {
  // Permission checks
  const canModifyStock = currentRole !== 'Delivery Staff';
  const canRegisterNewIngredient = currentRole === 'Owner' || currentRole === 'Manager';

  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [stockDelta, setStockDelta] = useState(1);
  const [stockActionType, setStockActionType] = useState<'In' | 'Out'>('In');

  // Form info for adding entirely new ingredient
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [regName, setRegName] = useState('');
  const [regCategory, setRegCategory] = useState<'Raw Material' | 'Packaging'>('Raw Material');
  const [regQty, setRegQty] = useState(100);
  const [regUnit, setRegUnit] = useState('Litres');
  const [regReorder, setRegReorder] = useState(50);
  const [regExpiry, setRegExpiry] = useState('');

  const handleStockUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedItem && canModifyStock) {
      const delta = stockActionType === 'In' ? stockDelta : -stockDelta;
      onUpdateStock(selectedItem.id, delta, stockActionType);
      setSelectedItem(null);
      setStockDelta(1);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (regName.trim() && canRegisterNewIngredient) {
      onAddInventoryItem({
        name: regName.trim(),
        category: regCategory,
        quantity: Number(regQty),
        unit: regUnit,
        reorderLevel: Number(regReorder),
        expiryDate: regExpiry || undefined
      });

      // reset
      setRegName('');
      setRegQty(100);
      setRegReorder(50);
      setRegExpiry('');
      setIsRegisterModalOpen(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 select-none animate-fadeIn">
      {/* Page Title & Stats ribbon */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#27272a] pb-4">
        <div>
          <span className="text-[11px] font-bold text-[#71717a] uppercase tracking-wider">Raw Ingredients, Bulk Packs & Containers</span>
          <h2 className="text-xl font-bold text-white mt-1">Inventory Health & Expirations</h2>
          <p className="text-xs text-[#a1a1aa] mt-1">Track key raw materials (Milk, Sugar, Khoya, Ghee), log allocations, and audit real-time stockouts.</p>
        </div>

        {canRegisterNewIngredient && (
          <button
            onClick={() => setIsRegisterModalOpen(true)}
            className="flex items-center gap-2 bg-[#18181b] border border-[#27272a] text-[#fafafa] hover:bg-[#1f1f23] text-sm font-semibold px-4 py-2 rounded-lg cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4 text-[#6366f1]" />
            Register Primary Ingredient
          </button>
        )}
      </div>

      {/* Grid of Critical Alerts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Reorder Alerts */}
        <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-4 flex items-start gap-3">
          <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500 border border-amber-500/15">
            <AlertTriangle className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <span className="text-xs font-bold text-white block uppercase tracking-wide leading-none">Reorder Level Alarms</span>
            <span className="text-2xl font-black text-white mt-1.5 block">
              {inventory.filter(i => i.quantity <= i.reorderLevel).length} Ingredients Low
            </span>
            <p className="text-[#a1a1aa] text-[11px] mt-1">Stock level dropped below the safe reservation threshold.</p>
          </div>
        </div>

        {/* Expiry alerts */}
        <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-4 flex items-start gap-3">
          <div className="p-2 bg-red-500/10 rounded-lg text-red-500 border border-red-500/15">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-white block uppercase tracking-wide leading-none">Fresh-Dairy Expiry Tracker</span>
            <span className="text-2xl font-black text-white mt-1.5 block">
              {inventory.filter(i => i.expiryDate).length} Batches Under Watch
            </span>
            <p className="text-[#a1a1aa] text-[11px] mt-1">Active daily monitoring of milk and curd batches.</p>
          </div>
        </div>
      </div>

      {/* Main Stock Inventory Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 columns - Stock Table */}
        <div className="lg:col-span-2 bg-[#09090b] border border-[#27272a] rounded-xl p-5 select-text">
          <div className="text-xs font-bold text-[#71717a] uppercase mb-4 tracking-wider">Active Inventory Stocks</div>
          <div className="space-y-4">
            {inventory.map((item) => {
              const isLow = item.quantity <= item.reorderLevel;
              const ratio = Math.min((item.quantity / (item.reorderLevel * 4)) * 100, 100);

              return (
                <div 
                  key={item.id} 
                  className={`p-4 rounded-lg bg-[#18181b]/30 border transition-all ${
                    isLow ? 'border-[#f97316]/30 bg-[#f97316]/2' : 'border-[#27272a]/60'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded ${isLow ? 'bg-amber-500/10 text-[#f97316]' : 'bg-[#18181b] text-[#a1a1aa] border border-[#27272a]'}`}>
                        <Package className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{item.name}</span>
                          <span className="px-1.5 py-0.5 text-[9px] font-bold bg-[#18181b] text-[#71717a] rounded uppercase tracking-wider">
                            {item.category}
                          </span>
                        </div>
                        <div className="text-xs text-[#a1a1aa] mt-1 flex flex-wrap items-center gap-3">
                          <span>Reorder Warning Point: <strong className="text-white">{item.reorderLevel} {item.unit}</strong></span>
                          {item.expiryDate && (
                            <span className="text-red-400 font-medium flex items-center gap-1">
                              • Expiry Date: {item.expiryDate}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Quantity status */}
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className="text-lg font-black text-white">{item.quantity}</span>
                        <span className="text-xs text-[#71717a] ml-1">{item.unit}</span>
                        {isLow && (
                          <span className="block text-[10px] text-[#f97316] font-bold uppercase tracking-wider mt-0.5">
                            ⚠️ Low stock reorder
                          </span>
                        )}
                      </div>

                      {canModifyStock && (
                        <button
                          onClick={() => {
                            setSelectedItem(item);
                            setStockActionType('In');
                            setStockDelta(20);
                          }}
                          className="px-2.5 py-1 text-xs font-bold leading-none bg-[#18181b] border border-[#27272a] text-white hover:border-[#6366f1] rounded cursor-pointer select-none"
                        >
                          Log Stock
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Stock Bar Level Indicator */}
                  <div className="mt-3.5 h-1.5 bg-[#18181b] rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${isLow ? 'bg-amber-500' : 'bg-emerald-500'}`}
                      style={{ width: `${ratio}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right column - Stock In/Out Log sheet panel */}
        <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-5 shrink-0 self-start">
          <div className="text-xs font-bold text-[#71717a] uppercase mb-4 tracking-wider">Stock Logistics Register</div>

          {selectedItem ? (
            <form onSubmit={handleStockUpdateSubmit} className="space-y-4">
              <div className="p-3 bg-[#18181b] rounded-lg border border-[#27272a] text-center">
                <span className="text-xs text-[#71717a] block uppercase font-bold">Selected Element</span>
                <span className="text-base font-bold text-white mt-1 block">{selectedItem.name}</span>
                <span className="text-xs text-[#a1a1aa] mt-0.5 block">Current level: {selectedItem.quantity} {selectedItem.unit}</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Log Direction</label>
                <div className="grid grid-cols-2 gap-2 bg-[#18181b] p-1 rounded-lg border border-[#27272a]">
                  <button
                    type="button"
                    onClick={() => setStockActionType('In')}
                    className={`py-1.5 rounded text-xs font-bold flex items-center justify-center gap-1 cursor-pointer select-none ${
                      stockActionType === 'In' ? 'bg-[#22c55e]/15 text-emerald-400 border border-emerald-500/20' : 'text-[#71717a] hover:text-[#fafafa]'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Stock In (Add)
                  </button>
                  <button
                    type="button"
                    onClick={() => setStockActionType('Out')}
                    className={`py-1.5 rounded text-xs font-bold flex items-center justify-center gap-1 cursor-pointer select-none ${
                      stockActionType === 'Out' ? 'bg-red-500/15 text-red-400 border border-red-500/20' : 'text-[#71717a] hover:text-[#fafafa]'
                    }`}
                  >
                    <Minus className="w-3.5 h-3.5" />
                    Stock Out (Use)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Log Amount ({selectedItem.unit})</label>
                <input
                  type="number"
                  min="1"
                  value={stockDelta}
                  onChange={(e) => setStockDelta(Number(e.target.value))}
                  className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                  required
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="flex-1 px-3 py-2 bg-transparent border border-[#27272a] text-sm font-semibold rounded-lg text-[#a1a1aa] hover:text-white cursor-pointer select-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`flex-1 px-3 py-2 text-sm font-bold rounded-lg text-white cursor-pointer select-none ${
                    stockActionType === 'In' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-red-600 hover:bg-red-500'
                  }`}
                >
                  Save Entry
                </button>
              </div>
            </form>
          ) : (
            <div className="text-center py-12 px-4 border border-dashed border-[#27272a] rounded-lg">
              <RefreshCcw className="w-8 h-8 mx-auto text-[#27272a] mb-2 animate-spin-slow" />
              <p className="text-xs text-[#71717a] leading-relaxed">
                Click any "Log Stock" action on the left items table to adjust quantities inside local inventory.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Register ingredient modal sheet */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm select-text">
          <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-6 w-full max-w-sm shadow-2xl relative">
            <h2 className="text-lg font-bold text-white mb-4">Register New Primary Ingredient</h2>
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Ingredient Name</label>
                <input
                  type="text"
                  placeholder="e.g. Buffalo Milk Fat"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Dimension Category</label>
                <div className="grid grid-cols-2 gap-2 text-center text-xs font-bold select-none">
                  <button
                    type="button"
                    onClick={() => setRegCategory('Raw Material')}
                    className={`py-1.5 border rounded cursor-pointer ${
                      regCategory === 'Raw Material' ? 'bg-[#6366f1]/10 text-[#6366f1] border-[#6366f1]/30' : 'bg-transparent text-[#71717a] border-[#27272a]'
                    }`}
                  >
                    Raw Material
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegCategory('Packaging')}
                    className={`py-1.5 border rounded cursor-pointer ${
                      regCategory === 'Packaging' ? 'bg-[#6366f1]/10 text-[#6366f1] border-[#6366f1]/30' : 'bg-transparent text-[#71717a] border-[#27272a]'
                    }`}
                  >
                    Packaging Box
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Initial Stock</label>
                  <input
                    type="number"
                    min="0"
                    value={regQty}
                    onChange={(e) => setRegQty(Number(e.target.value))}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Unit</label>
                  <input
                    type="text"
                    placeholder="Liters, kg, pcs"
                    value={regUnit}
                    onChange={(e) => setRegUnit(e.target.value)}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Reorder Alarm</label>
                  <input
                    type="number"
                    min="0"
                    value={regReorder}
                    onChange={(e) => setRegReorder(Number(e.target.value))}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Expiry (Optional)</label>
                  <input
                    type="date"
                    value={regExpiry}
                    onChange={(e) => setRegExpiry(e.target.value)}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-3">
                <button
                  type="button"
                  onClick={() => setIsRegisterModalOpen(false)}
                  className="px-4 py-2 border border-[#27272a] text-xs font-bold rounded-lg text-[#a1a1aa] hover:text-white cursor-pointer select-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#6366f1] text-xs font-bold rounded-lg text-white hover:bg-[#4f46e5] cursor-pointer select-none"
                >
                  Register Ingredient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
