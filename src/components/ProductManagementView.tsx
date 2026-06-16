import React, { useState } from 'react';
import { Product, UserRole } from '../types';
import { Tag, Plus, Pencil, Trash, X, Lock, ShieldAlert } from 'lucide-react';

interface ProductManagementViewProps {
  products: Product[];
  currentRole: UserRole;
  onAddProduct: (prod: Omit<Product, 'id' | 'tenantId'>) => void;
  onEditProduct: (p: Product) => void;
  onDeleteProduct: (id: string) => void;
}

export default function ProductManagementView({
  products,
  currentRole,
  onAddProduct,
  onEditProduct,
  onDeleteProduct
}: ProductManagementViewProps) {
  // RBAC Permission check
  const isWritable = currentRole === 'Owner' || currentRole === 'Manager';

  const [isOpenModal, setIsOpenModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Sweets');
  const [formSku, setFormSku] = useState('');
  const [formCostPrice, setFormCostPrice] = useState(0);
  const [formSellingPrice, setFormSellingPrice] = useState(0);
  const [formUnit, setFormUnit] = useState('kg');
  const [formShelfLife, setFormShelfLife] = useState(7);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormCategory('Sweets');
    setFormSku(`SKU-SW-${Math.floor(100 + Math.random() * 900)}`);
    setFormCostPrice(0);
    setFormSellingPrice(0);
    setFormUnit('kg');
    setFormShelfLife(7);
    setIsOpenModal(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setFormName(p.name);
    setFormCategory(p.category);
    setFormSku(p.sku);
    setFormCostPrice(p.costPrice);
    setFormSellingPrice(p.sellingPrice);
    setFormUnit(p.unit);
    setFormShelfLife(p.shelfLife);
    setIsOpenModal(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isWritable) return;

    const payload = {
      name: formName,
      category: formCategory,
      sku: formSku,
      costPrice: Number(formCostPrice),
      sellingPrice: Number(formSellingPrice),
      unit: formUnit,
      shelfLife: Number(formShelfLife)
    };

    if (editingProduct) {
      onEditProduct({
        ...editingProduct,
        ...payload
      });
    } else {
      onAddProduct(payload);
    }
    setIsOpenModal(false);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 select-none">
      {/* Header and RBAC info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#27272a] pb-4">
        <div>
          <span className="text-[11px] font-bold text-[#71717a] uppercase tracking-wider">Business catalog management</span>
          <h2 className="text-xl font-bold text-white mt-1">Sweets & Dairy Product Registry</h2>
          <p className="text-xs text-[#a1a1aa] mt-1">Configure retail products, dynamic SKU indexes, purchase cost lines, and shelf-life variables.</p>
        </div>

        {isWritable ? (
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 bg-[#6366f1] text-white hover:bg-[#4f46e5] text-sm font-semibold px-4 py-2 rounded-lg cursor-pointer select-none"
          >
            <Plus className="w-4 h-4" />
            Add New Catalog Product
          </button>
        ) : (
          <div className="flex items-center gap-2 bg-red-950/20 text-red-400 border border-red-500/15 text-xs font-semibold px-3.5 py-2 rounded-lg select-none">
            <Lock className="w-3.5 h-3.5" />
            Read-Only Registry (Access code locks item editing)
          </div>
        )}
      </div>

      {/* Products list visual grid */}
      <div className="bg-[#09090b] border border-[#27272a] rounded-xl overflow-hidden select-text">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-sans text-sm">
            <thead>
              <tr className="text-[#71717a] font-medium border-b border-[#27272a] text-xs uppercase tracking-wider bg-[#18181b]/20">
                <th className="py-3 px-5 font-semibold">Product SKU</th>
                <th className="py-3 px-5 font-semibold">Catalog Product Name</th>
                <th className="py-3 px-5 font-semibold">Category</th>
                <th className="py-3 px-5 font-semibold text-right">Cost Price</th>
                <th className="py-3 px-5 font-semibold text-right">Selling Price</th>
                <th className="py-3 px-5 font-semibold">Unit Dimension</th>
                <th className="py-3 px-5 font-semibold">Shelf Life</th>
                {isWritable && <th className="py-3 px-5 font-semibold text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#27272a]/60 text-white">
              {products.map((p) => {
                const profit = p.sellingPrice - p.costPrice;
                const profitPct = ((profit / p.costPrice) * 100).toFixed(0);

                return (
                  <tr key={p.id} className="hover:bg-[#18181b]/30 transition-all font-medium">
                    <td className="py-4 px-5 font-mono text-xs text-[#a1a1aa]">{p.sku}</td>
                    <td className="py-4 px-5 text-white font-bold">{p.name}</td>
                    <td className="py-4 px-5">
                      <span className="px-2 py-0.5 text-xs font-bold rounded bg-[#18181b] border border-[#27272a] text-[#a1a1aa]">
                        {p.category}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right font-semibold text-[#a1a1aa]">₹{p.costPrice.toLocaleString('en-IN')}</td>
                    <td className="py-4 px-5 text-right font-bold text-white">
                      ₹{p.sellingPrice.toLocaleString('en-IN')}
                      <span className="block text-[10px] text-emerald-500 font-medium">+{profitPct}% margin</span>
                    </td>
                    <td className="py-4 px-5 text-[#a1a1aa]">{p.unit}</td>
                    <td className="py-4 px-5 text-[#a1a1aa]">{p.shelfLife} Days</td>
                    {isWritable && (
                      <td className="py-4 px-5 text-right">
                        <div className="flex items-center justify-end gap-2 text-xs">
                          <button
                            onClick={() => openEditModal(p)}
                            className="p-1 text-[#a1a1aa] hover:text-[#6366f1] hover:bg-[#18181b] rounded cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Remove ${p.name} from the tenant catalog?`)) {
                                onDeleteProduct(p.id);
                              }
                            }}
                            className="p-1 text-[#a1a1aa] hover:text-red-500 hover:bg-[#18181b] rounded cursor-pointer"
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
              {products.length === 0 && (
                <tr>
                  <td colSpan={isWritable ? 8 : 7} className="text-center py-10 text-xs text-[#71717a]">
                    No items in the catalog. Press "Add New Catalog Product" to define elements.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit modal sheet */}
      {isOpenModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm select-text">
          <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-6 w-full max-w-md shadow-2xl relative">
            <button
              onClick={() => setIsOpenModal(false)}
              className="absolute right-4 top-4 text-[#71717a] hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-bold text-white mb-4">
              {editingProduct ? 'Update Catalog Product' : 'Register New Sweet / Dairy Item'}
            </h2>
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Product Name</label>
                <input
                  type="text"
                  placeholder="e.g. Premium Kesar Peda"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                  >
                    <option value="Sweets">Sweets</option>
                    <option value="Dairy">Dairy</option>
                    <option value="Packaging">Packaging</option>
                    <option value="Paneer">Paneer</option>
                    <option value="Dahi">Dahi</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">SKU Code</label>
                  <input
                    type="text"
                    value={formSku}
                    onChange={(e) => setFormSku(e.target.value)}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1] font-mono text-xs"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Cost Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formCostPrice}
                    onChange={(e) => setFormCostPrice(Number(e.target.value))}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Selling Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formSellingPrice}
                    onChange={(e) => setFormSellingPrice(Number(e.target.value))}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Measurement Unit</label>
                  <input
                    type="text"
                    placeholder="e.g. kg, Liter, box"
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value)}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Shelf Life (Days)</label>
                  <input
                    type="number"
                    min="1"
                    value={formShelfLife}
                    onChange={(e) => setFormShelfLife(Number(e.target.value))}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-[#27272a] mt-4">
                <button
                  type="button"
                  onClick={() => setIsOpenModal(false)}
                  className="px-4 py-2 rounded-lg bg-transparent border border-[#27272a] text-[#a1a1aa] text-sm hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#6366f1] text-white font-medium text-sm hover:bg-[#4f46e5] cursor-pointer"
                >
                  {editingProduct ? 'Save Changes' : 'Add to Catalog'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
