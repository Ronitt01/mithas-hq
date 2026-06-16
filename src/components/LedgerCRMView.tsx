import React, { useState } from 'react';
import { Customer, LedgerEntry, PaymentLog, Product, UserRole } from '../types';
import { Users, FileText, Plus, Landmark, CreditCard, ChevronRight, AlertTriangle, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface LedgerCRMViewProps {
  customers: Customer[];
  ledger: LedgerEntry[];
  payments: PaymentLog[];
  products: Product[];
  currentRole: UserRole;
  onAddCustomer: (c: Omit<Customer, 'id' | 'tenantId'>) => void;
  onAddLedgerEntry: (entry: Omit<LedgerEntry, 'id' | 'tenantId' | 'amount' | 'outstandingAmount'>) => void;
  onRegisterPayment: (log: Omit<PaymentLog, 'id' | 'tenantId' | 'customerName'>, amountPaid: number) => void;
}

type SubTab = 'ledger' | 'crm' | 'payments';

export default function LedgerCRMView({
  customers,
  ledger,
  payments,
  products,
  currentRole,
  onAddCustomer,
  onAddLedgerEntry,
  onRegisterPayment
}: LedgerCRMViewProps) {
  const [activeSub, setActiveSub] = useState<SubTab>('ledger');
  const isBillingStaff = currentRole === 'Owner' || currentRole === 'Manager' || currentRole === 'Cashier';

  // Modal open states
  const [isOpenCustomerModal, setIsOpenCustomerModal] = useState(false);
  const [isOpenSupplyModal, setIsOpenSupplyModal] = useState(false);
  const [paymentTargetEntry, setPaymentTargetEntry] = useState<LedgerEntry | null>(null);

  // Customer Form state
  const [custName, setCustName] = useState('');
  const [custContact, setCustContact] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custAddress, setCustAddress] = useState('');
  const [custGst, setCustGst] = useState('');
  const [custLimit, setCustLimit] = useState(100000);
  const [custDays, setCustDays] = useState(30);

  // Supply Form state
  const [supCustomerId, setSupCustomerId] = useState('');
  const [supProductIdx, setSupProductIdx] = useState(0);
  const [supQty, setSupQty] = useState(10);
  const [supRateOveride, setSupRateOverride] = useState(0);

  // Log Payment Form state
  const [payAmount, setPayAmount] = useState(0);
  const [payMethod, setPayMethod] = useState<'Cash' | 'UPI' | 'Bank Transfer' | 'Cheque'>('UPI');

  const handleCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBillingStaff) return;

    onAddCustomer({
      restaurantName: custName,
      contactPerson: custContact,
      phone: custPhone,
      address: custAddress,
      gst: custGst || 'NOT_FOUND',
      creditLimit: Number(custLimit),
      creditDays: Number(custDays)
    });

    setCustName('');
    setCustContact('');
    setCustPhone('');
    setCustAddress('');
    setCustGst('');
    setIsOpenCustomerModal(false);
  };

  const handleSupplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBillingStaff) return;

    const matchedCust = customers.find(c => c.id === supCustomerId);
    const matchedProd = products[supProductIdx];

    if (!matchedCust || !matchedProd) return;

    onAddLedgerEntry({
      customerId: matchedCust.id,
      customerName: matchedCust.restaurantName,
      itemName: matchedProd.name,
      quantity: Number(supQty),
      unit: matchedProd.unit,
      rate: Number(supRateOveride) > 0 ? Number(supRateOveride) : matchedProd.sellingPrice,
      date: new Date().toISOString().split('T')[0],
      paymentStatus: 'Unpaid'
    });

    setIsOpenSupplyModal(false);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBillingStaff || !paymentTargetEntry) return;

    onRegisterPayment({
      ledgerEntryId: paymentTargetEntry.id,
      amount: Number(payAmount),
      paymentMethod: payMethod,
      date: new Date().toISOString().split('T')[0]
    }, Number(payAmount));

    setPaymentTargetEntry(null);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 select-none animate-fadeIn">
      {/* Visual Title and sub tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#27272a] pb-4">
        <div>
          <span className="text-[11px] font-bold text-[#71717a] uppercase tracking-wider">B2B Trade, Credit Ledgering & CRM</span>
          <h2 className="text-xl font-bold text-white mt-1">Bulk Supply & Outstanding Debt</h2>
          <p className="text-xs text-[#a1a1aa] mt-1">Audit outstanding restaurant balances, secure payment transactions, and monitor credit risk parameters.</p>
        </div>

        {/* Action button based on selected sub tab */}
        {isBillingStaff && (
          <div className="flex gap-2">
            <button
              onClick={() => {
                if (customers.length > 0 && products.length > 0) {
                  setSupCustomerId(customers[0].id);
                  setSupProductIdx(0);
                  setSupRateOverride(products[0].sellingPrice);
                  setIsOpenSupplyModal(true);
                } else {
                  alert('Configure customers and catalog products first before logs.');
                }
              }}
              className="flex items-center gap-1.5 bg-[#6366f1] text-white hover:bg-[#4f46e5] text-xs font-bold px-3 py-2 rounded-lg cursor-pointer transform active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" />
              Dispatch Bulk Shipment
            </button>
            <button
              onClick={() => setIsOpenCustomerModal(true)}
              className="flex items-center gap-1.5 bg-[#18181b] border border-[#27272a] hover:border-[#6366f1] text-[#fafafa] text-xs font-bold px-3 py-2 rounded-lg cursor-pointer transition-all"
            >
              <Users className="w-4 h-4 text-[#6366f1]" />
              New Customer CRM
            </button>
          </div>
        )}
      </div>

      {/* Sub menu controls */}
      <div className="flex border-b border-[#27272a] gap-2 select-none">
        <button
          onClick={() => setActiveSub('ledger')}
          className={`pb-2.5 px-4 font-bold text-sm border-b-2 transition-all cursor-pointer ${
            activeSub === 'ledger' ? 'border-[#6366f1] text-white' : 'border-transparent text-[#71717a] hover:text-white'
          }`}
        >
          Bulk Supply Ledger
        </button>
        <button
          onClick={() => setActiveSub('crm')}
          className={`pb-2.5 px-4 font-bold text-sm border-b-2 transition-all cursor-pointer ${
            activeSub === 'crm' ? 'border-[#6366f1] text-white' : 'border-transparent text-[#71717a] hover:text-white'
          }`}
        >
          Customer Directory (CRM)
        </button>
        <button
          onClick={() => setActiveSub('payments')}
          className={`pb-2.5 px-4 font-bold text-sm border-b-2 transition-all cursor-pointer ${
            activeSub === 'payments' ? 'border-[#6366f1] text-white' : 'border-transparent text-[#71717a] hover:text-white'
          }`}
        >
          B2B Transaction History
        </button>
      </div>

      {/* Ledger sheet Tab */}
      {activeSub === 'ledger' && (
        <div className="bg-[#09090b] border border-[#27272a] rounded-xl overflow-hidden select-text">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-sans text-sm">
              <thead>
                <tr className="text-[#71717a] border-b border-[#27272a] text-xs uppercase tracking-wider bg-[#18181b]/20">
                  <th className="py-3 px-5 font-semibold">Date</th>
                  <th className="py-3 px-5 font-semibold">Restaurant Customer</th>
                  <th className="py-3 px-5 font-semibold">Shipped Items</th>
                  <th className="py-3 px-5 font-semibold text-right">Order Amount</th>
                  <th className="py-3 px-5 font-semibold text-right">Outstanding Bal</th>
                  <th className="py-3 px-5 font-semibold">Payment Status</th>
                  {isBillingStaff && <th className="py-3 px-5 font-semibold text-right">Settle</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27272a]/60 text-white">
                {ledger.map((row) => {
                  const tagColor = 
                    row.paymentStatus === 'Paid' ? 'bg-green-500/10 text-emerald-400' :
                    row.paymentStatus === 'Partial' ? 'bg-amber-500/10 text-[#f97316]' :
                    'bg-red-500/10 text-red-500';

                  const matchedCustomer = customers.find(c => c.id === row.customerId);
                  const isLimitBreached = matchedCustomer && row.outstandingAmount > matchedCustomer.creditLimit;

                  return (
                    <tr key={row.id} className="hover:bg-[#18181b]/30 transition-all font-medium">
                      <td className="py-4 px-5 text-xs text-[#a1a1aa] font-mono">{row.date}</td>
                      <td className="py-4 px-5">
                        <div className="font-bold flex items-center gap-1.5">
                          <span>{row.customerName}</span>
                          {isLimitBreached && (
                            <span className="px-1.5 py-0.2 text-[8px] font-bold bg-red-950/25 border border-red-500/20 text-red-400 rounded uppercase tracking-wider">
                              Limit Breach ⚠️
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-normal text-[#a1a1aa] block mt-0.5">Contact: {matchedCustomer?.contactPerson || 'N/A'}</span>
                      </td>
                      <td className="py-4 px-5 text-[#e4e4e7]">
                        {row.itemName} <span className="text-xs text-[#71717a] font-mono">({row.quantity} {row.unit})</span>
                      </td>
                      <td className="py-4 px-5 text-right font-bold">₹{row.amount.toLocaleString('en-IN')}</td>
                      <td className="py-4 px-5 text-right">
                        <span className={row.outstandingAmount > 0 ? 'text-red-400 font-bold' : 'text-emerald-500 font-bold'}>
                          ₹{row.outstandingAmount.toLocaleString('en-IN')}
                        </span>
                      </td>
                      <td className="py-4 px-5">
                        <span className={`px-2 py-0.5 rounded text-xs font-bold ${tagColor}`}>
                          {row.paymentStatus}
                        </span>
                      </td>
                      {isBillingStaff && (
                        <td className="py-4 px-5 text-right select-none">
                          {row.paymentStatus !== 'Paid' ? (
                            <button
                              onClick={() => {
                                setPaymentTargetEntry(row);
                                setPayAmount(row.outstandingAmount);
                              }}
                              className="px-2.5 py-1 bg-[#18181b] border border-[#27272a] hover:border-[#6366f1] text-[10px] font-bold rounded text-white flex items-center gap-1 ml-auto cursor-pointer"
                            >
                              Log Pay
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          ) : (
                            <div className="text-emerald-500 flex items-center justify-end gap-1 text-xs">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Checked
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CRM Customer List Tab */}
      {activeSub === 'crm' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 select-text">
          {customers.map((c) => {
            // calculated total current balance
            const balanceOwed = ledger
              .filter(l => l.customerId === c.id && l.paymentStatus !== 'Paid')
              .reduce((acc, curr) => acc + curr.outstandingAmount, 0);

            const percentageLimitUsed = Math.min((balanceOwed / c.creditLimit) * 100, 100);

            return (
              <div key={c.id} className="bg-[#09090b] border border-[#27272a] rounded-xl p-5 hover:border-[#27272a]/90 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white">{c.restaurantName}</h3>
                    <span className="text-xs text-[#71717a]">VAT / GSTIN: {c.gst}</span>
                  </div>
                  <span className="px-2 py-0.5 bg-[#18181b] border border-[#27272a] text-[#a1a1aa] text-[10px] font-bold rounded uppercase tracking-wider">
                    {c.creditDays} Credit Days Limit
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs font-semibold py-2 border-y border-[#27272a]/60 text-[#a1a1aa]">
                  <div>
                    Primary Contact: <span className="block text-white font-bold text-sm mt-0.5">{c.contactPerson}</span>
                  </div>
                  <div>
                    Mobile Link: <span className="block text-[#6366f1] font-mono text-sm mt-0.5">{c.phone}</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-[#71717a] uppercase">Credit Utilized</span>
                    <span className={balanceOwed > c.creditLimit ? 'text-red-400 font-bold' : 'text-white'}>
                      ₹{balanceOwed.toLocaleString('en-IN')} / <span className="text-[#71717a]">₹{c.creditLimit.toLocaleString('en-IN')} Limit</span>
                    </span>
                  </div>
                  <div className="h-1.5 bg-[#18181b] rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${balanceOwed > c.creditLimit ? 'bg-red-500' : 'bg-[#6366f1]'}`}
                      style={{ width: `${percentageLimitUsed}%` }}
                    />
                  </div>
                </div>

                <p className="text-[11px] text-[#71717a] leading-tight">Delivery Node: {c.address}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Transaction payments logs tab */}
      {activeSub === 'payments' && (
        <div className="bg-[#09090b] border border-[#27272a] rounded-xl overflow-hidden select-text">
          <div className="text-xs font-bold text-[#71717a] uppercase p-4 border-b border-[#27272a] tracking-wider select-none">
            Financial Dispatch Settlement Log
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left font-sans text-sm">
              <thead>
                <tr className="text-[#71717a] border-b border-[#27272a] text-xs uppercase tracking-wider bg-[#18181b]/10">
                  <th className="py-3 px-5 font-semibold">Payment ID</th>
                  <th className="py-3 px-5 font-semibold">Clearing Merchant</th>
                  <th className="py-3 px-5 font-semibold">Payment Instrument</th>
                  <th className="py-3 px-5 font-semibold">Transaction Date</th>
                  <th className="py-3 px-5 font-semibold text-right">Amount Cleared</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27272a]/60 text-white font-medium">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-[#18181b]/20 transition-all">
                    <td className="py-4 px-5 text-xs text-[#a1a1aa] font-mono">#{p.id}</td>
                    <td className="py-4 px-5 font-bold text-white">{p.customerName}</td>
                    <td className="py-4 px-5">
                      <span className="flex items-center gap-1.5 text-xs">
                        {p.paymentMethod === 'UPI' || p.paymentMethod === 'Bank Transfer' ? (
                          <Landmark className="w-3.5 h-3.5 text-[#6366f1]" />
                        ) : (
                          <CreditCard className="w-3.5 h-3.5 text-emerald-500" />
                        )}
                        {p.paymentMethod}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-xs text-[#a1a1aa]">{p.date}</td>
                    <td className="py-4 px-5 text-right font-black text-emerald-400">₹{p.amount.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
                {payments.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-12 text-xs text-[#71717a]">
                      No recorded settlements logged yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Register Customer CRM Modal */}
      {isOpenCustomerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm select-text">
          <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-6 w-full max-w-sm shadow-2xl relative">
            <h2 className="text-lg font-bold text-white mb-4">Register New Customer account</h2>
            <form onSubmit={handleCustomerSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Restaurant / Brand Name</label>
                <input
                  type="text"
                  placeholder="e.g. Radisson Blu Banquets"
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Contact Person</label>
                  <input
                    type="text"
                    placeholder="Manish"
                    value={custContact}
                    onChange={(e) => setCustContact(e.target.value)}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Mobile Number</label>
                  <input
                    type="tel"
                    placeholder="9988112233"
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value)}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Dispatch Address Node</label>
                <input
                  type="text"
                  placeholder="Outer Ring Road, Block C, Delhi"
                  value={custAddress}
                  onChange={(e) => setCustAddress(e.target.value)}
                  className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">GSTIN Number</label>
                <input
                  type="text"
                  placeholder="07AAAAA1111A1Z1"
                  value={custGst}
                  onChange={(e) => setCustGst(e.target.value)}
                  className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Credit Limit (₹)</label>
                  <input
                    type="number"
                    min="1000"
                    value={custLimit}
                    onChange={(e) => setCustLimit(Number(e.target.value))}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Credit Days</label>
                  <input
                    type="number"
                    min="1"
                    value={custDays}
                    onChange={(e) => setCustDays(Number(e.target.value))}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-3">
                <button
                  type="button"
                  onClick={() => setIsOpenCustomerModal(false)}
                  className="px-4 py-2 border border-[#27272a] text-xs font-bold rounded-lg text-[#a1a1aa] hover:text-white cursor-pointer select-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#6366f1] text-xs font-bold rounded-lg text-white hover:bg-[#4f46e5] cursor-pointer select-none"
                >
                  Save Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bill Dispatch shipment Modal */}
      {isOpenSupplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm select-text">
          <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-6 w-full max-w-sm shadow-2xl relative">
            <h2 className="text-lg font-bold text-white mb-4">Log Outward Bulk Dispatch</h2>
            <form onSubmit={handleSupplySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Linked CRM Customer</label>
                <select
                  value={supCustomerId}
                  onChange={(e) => setSupCustomerId(e.target.value)}
                  className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                >
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.restaurantName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Catalog Product Item</label>
                <select
                  value={supProductIdx}
                  onChange={(e) => {
                    const idx = Number(e.target.value);
                    setSupProductIdx(idx);
                    setSupRateOverride(products[idx].sellingPrice);
                  }}
                  className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                >
                  {products.map((p, i) => (
                    <option key={p.id} value={i}>{p.name} (Base ₹{p.sellingPrice}/{p.unit})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Quantity Outward</label>
                  <input
                    type="number"
                    min="1"
                    value={supQty}
                    onChange={(e) => setSupQty(Number(e.target.value))}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Selling Rate (₹)</label>
                  <input
                    type="number"
                    min="1"
                    value={supRateOveride}
                    onChange={(e) => setSupRateOverride(Number(e.target.value))}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                    required
                  />
                </div>
              </div>

              <div className="p-3 bg-[#18181b] text-center rounded-lg border border-[#27272a] ">
                <span className="text-xs text-[#71717a] block font-bold uppercase">Estimated Gross Bill</span>
                <span className="text-xl font-black text-white block mt-1">₹{(supQty * (supRateOveride || 0)).toLocaleString('en-IN')}</span>
              </div>

              <div className="flex gap-2 justify-end pt-3">
                <button
                  type="button"
                  onClick={() => setIsOpenSupplyModal(false)}
                  className="px-4 py-2 border border-[#27272a] text-xs font-bold rounded-lg text-[#a1a1aa] hover:text-white cursor-pointer select-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#6366f1] text-xs font-bold rounded-lg text-white hover:bg-[#4f46e5] cursor-pointer select-none"
                >
                  Record Billing Outward
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Log Payment Settlement Modal */}
      {paymentTargetEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm select-text">
          <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-6 w-full max-w-sm shadow-2xl relative">
            <h2 className="text-lg font-bold text-white mb-2">Record Settlement Received</h2>
            <p className="text-xs text-[#a1a1aa] mb-4">Clearing pending ledger items for **{paymentTargetEntry.customerName}**.</p>
            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              <div className="p-3 bg-[#18181b] rounded border border-[#27272a] text-xs space-y-1 text-white">
                <div>Invoice Reference Amount: <strong>₹{paymentTargetEntry.amount.toLocaleString('en-IN')}</strong></div>
                <div>Outstanding Remaining: <strong className="text-red-400">₹{paymentTargetEntry.outstandingAmount.toLocaleString('en-IN')}</strong></div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Payment Method</label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as any)}
                  className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                >
                  <option value="UPI">UPI (Digital Direct)</option>
                  <option value="Cash">Cash (Immediate Liquidity)</option>
                  <option value="Bank Transfer">Bank Transfer (IMPS/NEFT)</option>
                  <option value="Cheque">Physical Cheque (Clearance required)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#71717a] uppercase mb-1.5 tracking-wider">Amount Paid (₹)</label>
                <input
                  type="number"
                  min="1"
                  max={paymentTargetEntry.outstandingAmount}
                  value={payAmount}
                  onChange={(e) => setPayAmount(Number(e.target.value))}
                  className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366f1]"
                  required
                />
                <span className="text-[10px] text-[#71717a] mt-1 block">
                  Partial payments are accepted. Any remainder stays in outstanding receivables.
                </span>
              </div>

              <div className="flex gap-2 justify-end pt-3">
                <button
                  type="button"
                  onClick={() => setPaymentTargetEntry(null)}
                  className="px-4 py-2 border border-[#27272a] text-xs font-bold rounded-lg text-[#a1a1aa] hover:text-white cursor-pointer select-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-xs font-bold rounded-lg text-white hover:bg-emerald-500 cursor-pointer select-none"
                >
                  Record Settlement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
