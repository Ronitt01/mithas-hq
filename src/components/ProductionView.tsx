import React, { useState } from 'react';
import { ProductionLog, Product, UserRole } from '../types';
import { CookingPot, Plus, Play, CheckCircle2, ChevronRight, Ban } from 'lucide-react';

interface ProductionViewProps {
  production: ProductionLog[];
  products: Product[];
  currentRole: UserRole;
  onAddProductionRun: (run: Omit<ProductionLog, 'id' | 'tenantId'>) => void;
  onProgressProductionStatus: (id: string, currentStatus: ProductionLog['status']) => void;
  onCancelProductionRun: (id: string) => void;
}

export default function ProductionView({
  production,
  products,
  currentRole,
  onAddProductionRun,
  onProgressProductionStatus,
  onCancelProductionRun
}: ProductionViewProps) {
  // Permission checks
  const canModifyProduction = currentRole === 'Owner' || currentRole === 'Manager' || currentRole === 'Production Staff';

  const [isOpenModal, setIsOpenModal] = useState(false);

  // Form states
  const [formProductId, setFormProductId] = useState('');
  const [formPlannedQty, setFormPlannedQty] = useState(50);
  const [formCost, setFormCost] = useState(15000);
  const [formCategory, setFormCategory] = useState<'Milk Production' | 'Paneer Production' | 'Dahi Production' | 'Sweet Production'>('Sweet Production');

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canModifyProduction) return;

    const matchedProduct = products.find(p => p.id === formProductId);
    const productName = matchedProduct ? matchedProduct.name : 'Unknown Product';
    const unit = matchedProduct ? matchedProduct.unit : 'kg';

    onAddProductionRun({
      productId: formProductId || 'custom_p',
      productName,
      plannedQty: Number(formPlannedQty),
      actualQty: 0,
      unit,
      productionCost: Number(formCost),
      productionDate: new Date().toISOString().split('T')[0],
      category: formCategory,
      status: 'Planned'
    });

    setFormProductId('');
    setIsOpenModal(false);
  };

  const getNextStatusLabel = (status: ProductionLog['status']) => {
    switch (status) {
      case 'Planned': return 'Start Cooking';
      case 'Cooking': return 'Cool & Set';
      case 'Setting': return 'Complete Batch';
      default: return 'Done';
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 select-none animate-fadeIn">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#27272a] pb-4">
        <div>
          <span className="text-[11px] font-bold text-[#71717a] uppercase tracking-wider">Kitchen & Processing Operations</span>
          <h2 className="text-xl font-bold text-white mt-1">Production Runs & Batch Queues</h2>
          <p className="text-xs text-[#a1a1aa] mt-1">Track scheduled batch processing, transition from cooking to setting, and monitor per-kilogram production cost lines.</p>
        </div>

        {canModifyProduction && (
          <button
            onClick={() => {
              if (products.length > 0) {
                setFormProductId(products[0].id);
                setIsOpenModal(true);
              } else {
                alert('Register at least one catalog product before initiating production runs.');
              }
            }}
            className="flex items-center gap-2 bg-[#6366f1] text-white hover:bg-[#4f46e5] text-sm font-semibold px-4 py-2 rounded-lg cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4" />
            Schedule New Batch
          </button>
        )}
      </div>

      {/* Production List Container */}
      <div className="bg-[#09090b] border border-[#27272a] rounded-xl overflow-hidden select-text">
        <div className="text-xs font-bold text-[#71717a] uppercase p-4 border-b border-[#27272a] tracking-wider select-none">
          Active Manufacturing Log Sheet
        </div>

        <div className="divide-y divide-[#27272a]">
          {production.map((p) => {
            const isDone = p.status === 'Done';
            const progressPct = 
              p.status === 'Planned' ? 10 :
              p.status === 'Cooking' ? 50 :
              p.status === 'Setting' ? 80 : 100;

            const badgeStyle = 
              p.status === 'Done' ? 'bg-green-500/10 text-emerald-400 border border-green-500/20' : 
              p.status === 'Setting' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 
              p.status === 'Cooking' ? 'bg-amber-500/10 text-[#f97316] border border-amber-500/20' : 
              'bg-zinc-700/20 text-zinc-400 border border-zinc-700/30';

            return (
              <div key={p.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#18181b]/10 transition-colors">
                {/* Details */}
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${badgeStyle}`}>
                      {p.status}
                    </span>
                    <span className="text-xs text-[#71717a] font-mono">{p.productionDate}</span>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <h3 className="text-base font-bold text-white">{p.productName}</h3>
                    <span className="text-xs text-[#a1a1aa] font-mono">({p.category})</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-medium text-[#a1a1aa] pt-1">
                    <div>
                      Planned Target: <span className="text-white block font-bold text-sm mt-0.5">{p.plannedQty} {p.unit}</span>
                    </div>
                    <div>
                      Actual Output: <span className="text-white block font-bold text-sm mt-0.5">{p.status === 'Done' ? p.actualQty : 'In Progress'}</span>
                    </div>
                    <div>
                      Total Cost: <span className="text-white block font-bold text-sm mt-0.5">₹{p.productionCost.toLocaleString('en-IN')}</span>
                    </div>
                    <div>
                      Avg Recipe Cost: <span className="text-white block font-bold text-sm mt-0.5">₹{(p.productionCost / p.plannedQty).toFixed(1)} / {p.unit}</span>
                    </div>
                  </div>

                  {/* Progress Line */}
                  <div className="pt-2">
                    <div className="h-1 bg-[#18181b] rounded-full overflow-hidden w-full max-w-md">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${
                          p.status === 'Done' ? 'bg-green-500' :
                          p.status === 'Setting' ? 'bg-blue-500' : 'bg-amber-500'
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Progress Control Actions (RBAC guarded) */}
                {canModifyProduction && !isDone && (
                  <div className="flex items-center gap-2 self-start sm:self-center">
                    <button
                      onClick={() => onProgressProductionStatus(p.id, p.status)}
                      className="px-3.5 py-1.5 bg-[#6366f1] hover:bg-[#4f46e5] text-xs font-bold rounded-lg text-white flex items-center gap-1.5 transition-all select-none cursor-pointer"
                    >
                      {p.status === 'Setting' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {getNextStatusLabel(p.status)}
                      {p.status !== 'Setting' && <ChevronRight className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Cancel this production batch run?')) {
                          onCancelProductionRun(p.id);
                        }
                      }}
                      className="p-2 bg-transparent text-[#71717a] hover:text-red-500 hover:bg-[#18181b] border border-[#27272a] rounded-lg transition-all cursor-pointer"
                      title="Cancel Batch"
                    >
                      <Ban className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          {production.length === 0 && (
            <div className="text-center py-16">
              <CookingPot className="w-12 h-12 mx-auto text-[#27272a] mb-3 animate-pulse" />
              <p className="text-sm text-[#71717a] max-w-sm mx-auto">
                No manufacturing runs scheduled. Add a batch log to coordinate milk coagulation or sweet setting pipelines.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Production Run Modal */}
      {isOpenModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm select-text">
          <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-6 w-full max-w-sm shadow-2xl relative">
            <h2 className="text-lg font-bold text-white mb-4">Start Kitchen Production Batch</h2>
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Select Product Catalog Link</label>
                <select
                  value={formProductId}
                  onChange={(e) => setFormProductId(e.target.value)}
                  className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.unit})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Category Category</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as any)}
                  className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                >
                  <option value="Sweet Production">Sweet Production</option>
                  <option value="Milk Production">Milk Production</option>
                  <option value="Paneer Production">Paneer Production</option>
                  <option value="Dahi Production">Dahi Production</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Planned Target Qty</label>
                  <input
                    type="number"
                    min="1"
                    value={formPlannedQty}
                    onChange={(e) => setFormPlannedQty(Number(e.target.value))}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Estimated Cost (₹)</label>
                  <input
                    type="number"
                    min="1"
                    value={formCost}
                    onChange={(e) => setFormCost(Number(e.target.value))}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-3">
                <button
                  type="button"
                  onClick={() => setIsOpenModal(false)}
                  className="px-4 py-2 border border-[#27272a] text-xs font-bold rounded-lg text-[#a1a1aa] hover:text-white cursor-pointer select-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#6366f1] text-xs font-bold rounded-lg text-white hover:bg-[#4f46e5] cursor-pointer select-none"
                >
                  Schedule Batch Start
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
