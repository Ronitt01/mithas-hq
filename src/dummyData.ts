import { Product, InventoryItem, ProductionLog, Customer, LedgerEntry, PaymentLog, Tenant } from './types';

export const INITIAL_TENANTS: Tenant[] = [
  {
    id: 'sham_sweets',
    name: 'Sham Sweets',
    gst: '07AAAAA1111A1Z1',
    address: 'Clock Tower, Chandni Chowk, Delhi - 110006',
    phone: '+91 98765 43210'
  },
  {
    id: 'gupta_sweets',
    name: 'Gupta Sweets & Caterers',
    gst: '08BBBBB2222B2Z2',
    address: 'Sector 15, Gurgaon, Haryana - 122001',
    phone: '+91 99887 76655'
  },
  {
    id: 'royal_dairy',
    name: 'Royal Dairy Farm',
    gst: '09CCCCC3333C3Z3',
    address: 'G.T. Road, Karnal, Haryana - 132001',
    phone: '+91 91234 56789'
  }
];

// Initial items for Sham Sweets
const SHAM_SWEETS_PRODUCTS: Product[] = [
  { id: 'p_ss_1', tenantId: 'sham_sweets', name: 'Kaju Katli', category: 'Sweets', sku: 'SKU-KK-01', costPrice: 650, sellingPrice: 900, unit: 'kg', shelfLife: 30 },
  { id: 'p_ss_2', tenantId: 'sham_sweets', name: 'Milk Cake', category: 'Sweets', sku: 'SKU-MC-02', costPrice: 320, sellingPrice: 500, unit: 'kg', shelfLife: 7 },
  { id: 'p_ss_3', tenantId: 'sham_sweets', name: 'Gulab Jamun', category: 'Sweets', sku: 'SKU-GJ-03', costPrice: 180, sellingPrice: 320, unit: 'kg', shelfLife: 5 },
  { id: 'p_ss_4', tenantId: 'sham_sweets', name: 'Fresh Paneer', category: 'Dairy', sku: 'SKU-FP-04', costPrice: 240, sellingPrice: 380, unit: 'kg', shelfLife: 3 },
  { id: 'p_ss_5', tenantId: 'sham_sweets', name: 'Sweet Dahi', category: 'Dairy', sku: 'SKU-SD-05', costPrice: 60, sellingPrice: 110, unit: 'kg', shelfLife: 4 },
  { id: 'p_ss_6', tenantId: 'sham_sweets', name: 'Motichoor Laddu', category: 'Sweets', sku: 'SKU-ML-06', costPrice: 150, sellingPrice: 280, unit: 'kg', shelfLife: 15 }
];

const SHAM_SWEETS_INVENTORY: InventoryItem[] = [
  { id: 'i_ss_1', tenantId: 'sham_sweets', name: 'Milk', category: 'Raw Material', quantity: 420, unit: 'Liters', reorderLevel: 100, expiryDate: '2026-06-18' },
  { id: 'i_ss_2', tenantId: 'sham_sweets', name: 'Sugar', category: 'Raw Material', quantity: 950, unit: 'kg', reorderLevel: 200 },
  { id: 'i_ss_3', tenantId: 'sham_sweets', name: 'Khoya', category: 'Raw Material', quantity: 85, unit: 'kg', reorderLevel: 25, expiryDate: '2026-06-19' },
  { id: 'i_ss_4', tenantId: 'sham_sweets', name: 'Ghee', category: 'Raw Material', quantity: 180, unit: 'kg', reorderLevel: 40 },
  { id: 'i_ss_5', tenantId: 'sham_sweets', name: 'Dry Fruits (Mixed)', category: 'Raw Material', quantity: 45, unit: 'kg', reorderLevel: 15 },
  { id: 'i_ss_6', tenantId: 'sham_sweets', name: 'Designer Boxes', category: 'Packaging', quantity: 600, unit: 'pcs', reorderLevel: 150 }
];

const SHAM_SWEETS_PRODUCTION: ProductionLog[] = [
  { id: 'pr_ss_1', tenantId: 'sham_sweets', productId: 'p_ss_1', productName: 'Kaju Katli', plannedQty: 50, actualQty: 0, unit: 'kg', productionCost: 32500, productionDate: '2026-06-16', category: 'Sweet Production', status: 'Cooking' },
  { id: 'pr_ss_2', tenantId: 'sham_sweets', productId: 'p_ss_2', productName: 'Milk Cake', plannedQty: 30, actualQty: 32, unit: 'kg', productionCost: 10240, productionDate: '2026-06-16', category: 'Sweet Production', status: 'Setting' },
  { id: 'pr_ss_3', tenantId: 'sham_sweets', productId: 'p_ss_4', productName: 'Fresh Paneer', plannedQty: 100, actualQty: 105, unit: 'kg', productionCost: 25200, productionDate: '2026-06-16', category: 'Paneer Production', status: 'Done' },
  { id: 'pr_ss_4', tenantId: 'sham_sweets', productId: 'p_ss_3', productName: 'Rasgulla', plannedQty: 40, actualQty: 0, unit: 'kg', productionCost: 6400, productionDate: '2026-06-16', category: 'Sweet Production', status: 'Cooking' }
];

const SHAM_SWEETS_CUSTOMERS: Customer[] = [
  { id: 'c_ss_1', tenantId: 'sham_sweets', restaurantName: 'Royal Palace Restaurant', contactPerson: 'Manish Singh', phone: '09811122233', address: 'Delhi Cantonment Road, Delhi', gst: '07BBBBB4444F1ZX', creditLimit: 100000, creditDays: 15 },
  { id: 'c_ss_2', tenantId: 'sham_sweets', restaurantName: 'Bikaner Express', contactPerson: 'Surendra Kumar', phone: '09955544433', address: 'Connaught Place, New Delhi', gst: '07KKKKK5555R2ZW', creditLimit: 200000, creditDays: 30 },
  { id: 'c_ss_3', tenantId: 'sham_sweets', restaurantName: 'Gupta Caterers', contactPerson: 'Alok Gupta', phone: '08877766655', address: 'DLF Phase 3, Gurgaon', gst: '08GGGGG1111A3ZS', creditLimit: 150000, creditDays: 20 }
];

const SHAM_SWEETS_LEDGER: LedgerEntry[] = [
  {
    id: 'l_ss_1',
    tenantId: 'sham_sweets',
    customerId: 'c_ss_1',
    customerName: 'Royal Palace Restaurant',
    itemName: 'Paneer, Dahi',
    quantity: 60,
    unit: 'kg+L',
    rate: 300,
    amount: 18400,
    date: '2026-06-15',
    paymentStatus: 'Unpaid',
    outstandingAmount: 18400
  },
  {
    id: 'l_ss_2',
    tenantId: 'sham_sweets',
    customerId: 'c_ss_2',
    customerName: 'Bikaner Express',
    itemName: 'Milk, Khoya',
    quantity: 110,
    unit: 'Liters/kg',
    rate: 110,
    amount: 12200,
    date: '2026-06-14',
    paymentStatus: 'Paid',
    outstandingAmount: 0
  },
  {
    id: 'l_ss_3',
    tenantId: 'sham_sweets',
    customerId: 'c_ss_3',
    customerName: 'Gupta Caterers',
    itemName: 'Mix Sweets',
    quantity: 25,
    unit: 'kg',
    rate: 580,
    amount: 14500,
    date: '2026-06-14',
    paymentStatus: 'Partial',
    outstandingAmount: 6500
  }
];

const SHAM_SWEETS_PAYMENTS: PaymentLog[] = [
  { id: 'pay_ss_1', tenantId: 'sham_sweets', ledgerEntryId: 'l_ss_2', customerName: 'Bikaner Express', amount: 12200, paymentMethod: 'UPI', date: '2026-06-14' },
  { id: 'pay_ss_2', tenantId: 'sham_sweets', ledgerEntryId: 'l_ss_3', customerName: 'Gupta Caterers', amount: 8000, paymentMethod: 'Cash', date: '2026-06-15' }
];


// Initial items for Gupta Sweets
const GUPTA_SWEETS_PRODUCTS: Product[] = [
  { id: 'p_gs_1', tenantId: 'gupta_sweets', name: 'Motichoor Laddu', category: 'Sweets', sku: 'SKU-ML-01', costPrice: 130, sellingPrice: 240, unit: 'kg', shelfLife: 15 },
  { id: 'p_gs_2', tenantId: 'gupta_sweets', name: 'Besan Barfi', category: 'Sweets', sku: 'SKU-BB-02', costPrice: 160, sellingPrice: 300, unit: 'kg', shelfLife: 20 },
  { id: 'p_gs_3', tenantId: 'gupta_sweets', name: 'Gulab Jamun Premium', category: 'Sweets', sku: 'SKU-GJP-03', costPrice: 200, sellingPrice: 360, unit: 'kg', shelfLife: 6 },
  { id: 'p_gs_4', tenantId: 'gupta_sweets', name: 'Cow Milk Pure', category: 'Dairy', sku: 'SKU-CM-04', costPrice: 42, sellingPrice: 65, unit: 'L', shelfLife: 2 }
];

const GUPTA_SWEETS_INVENTORY: InventoryItem[] = [
  { id: 'i_gs_1', tenantId: 'gupta_sweets', name: 'Milk', category: 'Raw Material', quantity: 210, unit: 'Liters', reorderLevel: 80, expiryDate: '2026-06-17' },
  { id: 'i_gs_2', tenantId: 'gupta_sweets', name: 'Sugar', category: 'Raw Material', quantity: 1200, unit: 'kg', reorderLevel: 300 },
  { id: 'i_gs_3', tenantId: 'gupta_sweets', name: 'Besan (Gram Flour)', category: 'Raw Material', quantity: 450, unit: 'kg', reorderLevel: 100 },
  { id: 'i_gs_4', tenantId: 'gupta_sweets', name: 'Ghee', category: 'Raw Material', quantity: 280, unit: 'kg', reorderLevel: 50 }
];

const GUPTA_SWEETS_PRODUCTION: ProductionLog[] = [
  { id: 'pr_gs_1', tenantId: 'gupta_sweets', productId: 'p_gs_1', productName: 'Motichoor Laddu', plannedQty: 120, actualQty: 125, unit: 'kg', productionCost: 16250, productionDate: '2026-06-16', category: 'Sweet Production', status: 'Done' },
  { id: 'pr_gs_2', tenantId: 'gupta_sweets', productId: 'p_gs_2', productName: 'Besan Barfi', plannedQty: 80, actualQty: 0, unit: 'kg', productionCost: 12800, productionDate: '2026-06-16', category: 'Sweet Production', status: 'Cooking' }
];

const GUPTA_SWEETS_CUSTOMERS: Customer[] = [
  { id: 'c_gs_1', tenantId: 'gupta_sweets', restaurantName: 'Haldiram Franchises Gurgaon', contactPerson: 'Ramesh Gupta', phone: '09811223344', address: 'MG Road, Gurgaon', gst: '08HHHHH2222J1ZZ', creditLimit: 500000, creditDays: 45 },
  { id: 'c_gs_2', tenantId: 'gupta_sweets', restaurantName: 'Oberoi banquet organizers', contactPerson: 'Vikesh Khanna', phone: '09900011122', address: 'Sohna Road, Gurgaon', gst: '08PPPPP3333B3ZA', creditLimit: 300000, creditDays: 30 }
];

const GUPTA_SWEETS_LEDGER: LedgerEntry[] = [
  {
    id: 'l_gs_1',
    tenantId: 'gupta_sweets',
    customerId: 'c_gs_1',
    customerName: 'Haldiram Franchises Gurgaon',
    itemName: 'Motichoor Laddu, Sweets',
    quantity: 150,
    unit: 'kg',
    rate: 240,
    amount: 36000,
    date: '2026-06-14',
    paymentStatus: 'Paid',
    outstandingAmount: 0
  },
  {
    id: 'l_gs_2',
    tenantId: 'gupta_sweets',
    customerId: 'c_gs_2',
    customerName: 'Oberoi banquet organizers',
    itemName: 'Assorted Mithas Boxes',
    quantity: 300,
    unit: 'pcs',
    rate: 350,
    amount: 105000,
    date: '2026-06-15',
    paymentStatus: 'Unpaid',
    outstandingAmount: 105000
  }
];

const GUPTA_SWEETS_PAYMENTS: PaymentLog[] = [
  { id: 'pay_gs_1', tenantId: 'gupta_sweets', ledgerEntryId: 'l_gs_1', customerName: 'Haldiram Franchises Gurgaon', amount: 36000, paymentMethod: 'Bank Transfer', date: '2026-06-15' }
];


// Initial items for Royal Dairy
const ROYAL_DAIRY_PRODUCTS: Product[] = [
  { id: 'p_rd_1', tenantId: 'royal_dairy', name: 'Standard Pasteurized Milk', category: 'Dairy', sku: 'SKU-SM-01', costPrice: 38, sellingPrice: 56, unit: 'L', shelfLife: 2 },
  { id: 'p_rd_2', tenantId: 'royal_dairy', name: 'Fresh Paneer Block', category: 'Dairy', sku: 'SKU-PB-02', costPrice: 220, sellingPrice: 350, unit: 'kg', shelfLife: 3 },
  { id: 'p_rd_3', tenantId: 'royal_dairy', name: 'Thick Dahi Cup 400g', category: 'Dairy', sku: 'SKU-DH-03', costPrice: 18, sellingPrice: 35, unit: 'cup', shelfLife: 6 },
  { id: 'p_rd_4', tenantId: 'royal_dairy', name: 'Salted Ghee Tin 1L', category: 'Dairy', sku: 'SKU-GH-04', costPrice: 510, sellingPrice: 720, unit: 'tin', shelfLife: 180 }
];

const ROYAL_DAIRY_INVENTORY: InventoryItem[] = [
  { id: 'i_rd_1', tenantId: 'royal_dairy', name: 'Raw Buffalo Milk', category: 'Raw Material', quantity: 2800, unit: 'Liters', reorderLevel: 500, expiryDate: '2026-06-18' },
  { id: 'i_rd_2', tenantId: 'royal_dairy', name: 'Lactic Culture', category: 'Raw Material', quantity: 12, unit: 'kg', reorderLevel: 2, expiryDate: '2026-07-20' },
  { id: 'i_rd_3', tenantId: 'royal_dairy', name: 'Coagulating Agent', category: 'Raw Material', quantity: 38, unit: 'Liters', reorderLevel: 5 },
  { id: 'i_rd_4', tenantId: 'royal_dairy', name: 'Milk Pouches (Empty LP)', category: 'Packaging', quantity: 12000, unit: 'pcs', reorderLevel: 2000 }
];

const ROYAL_DAIRY_PRODUCTION: ProductionLog[] = [
  { id: 'pr_rd_1', tenantId: 'royal_dairy', productId: 'p_rd_1', productName: 'Standard Pasteurized Milk', plannedQty: 1000, actualQty: 1020, unit: 'L', productionCost: 38760, productionDate: '2026-06-16', category: 'Milk Production', status: 'Done' },
  { id: 'pr_rd_2', tenantId: 'royal_dairy', productId: 'p_rd_2', productName: 'Fresh Paneer Block', plannedQty: 150, actualQty: 150, unit: 'kg', productionCost: 33000, productionDate: '2026-06-16', category: 'Paneer Production', status: 'Done' },
  { id: 'pr_rd_3', tenantId: 'royal_dairy', productId: 'p_rd_3', productName: 'Thick Dahi Cup 400g', plannedQty: 600, actualQty: 0, unit: 'cup', productionCost: 10800, productionDate: '2026-06-16', category: 'Dahi Production', status: 'Setting' }
];

const ROYAL_DAIRY_CUSTOMERS: Customer[] = [
  { id: 'c_rd_1', tenantId: 'royal_dairy', restaurantName: 'Marriott Sweets & Bakery', contactPerson: 'Nitin Gupta', phone: '09812345600', address: 'Aerocity, New Delhi', gst: '07MMMMM7777T1ZM', creditLimit: 400000, creditDays: 30 },
  { id: 'c_rd_2', tenantId: 'royal_dairy', restaurantName: 'Sagar Ratna Food Chain', contactPerson: 'Venu Srinivasan', phone: '09911224455', address: 'Defense Colony, Delhi', gst: '07SSSSS8888D4ZP', creditLimit: 500000, creditDays: 15 }
];

const ROYAL_DAIRY_LEDGER: LedgerEntry[] = [
  {
    id: 'l_rd_1',
    tenantId: 'royal_dairy',
    customerId: 'c_rd_1',
    customerName: 'Marriott Sweets & Bakery',
    itemName: 'Milk, Fresh Paneer',
    quantity: 500,
    unit: 'L/kg',
    rate: 180,
    amount: 92000,
    date: '2026-06-15',
    paymentStatus: 'Unpaid',
    outstandingAmount: 92000
  },
  {
    id: 'l_rd_2',
    tenantId: 'royal_dairy',
    customerId: 'c_rd_2',
    customerName: 'Sagar Ratna Food Chain',
    itemName: 'Sweet Dahi Cups, Milk',
    quantity: 1200,
    unit: 'pcs/L',
    rate: 45,
    amount: 54000,
    date: '2026-06-13',
    paymentStatus: 'Paid',
    outstandingAmount: 0
  }
];

const ROYAL_DAIRY_PAYMENTS: PaymentLog[] = [
  { id: 'pay_rd_1', tenantId: 'royal_dairy', ledgerEntryId: 'l_rd_2', customerName: 'Sagar Ratna Food Chain', amount: 54000, paymentMethod: 'UPI', date: '2026-06-14' }
];


// Aggregate lists
export const getProducts = (tenantId: string): Product[] => {
  const local = localStorage.getItem(`mithas_products_${tenantId}`);
  if (local) {
    try { return JSON.parse(local); } catch (e) { /* ignore */ }
  }
  const defaults = tenantId === 'sham_sweets' ? SHAM_SWEETS_PRODUCTS :
                   tenantId === 'gupta_sweets' ? GUPTA_SWEETS_PRODUCTS :
                   tenantId === 'royal_dairy' ? ROYAL_DAIRY_PRODUCTS : [];
  localStorage.setItem(`mithas_products_${tenantId}`, JSON.stringify(defaults));
  return defaults;
};

export const getInventory = (tenantId: string): InventoryItem[] => {
  const local = localStorage.getItem(`mithas_inventory_${tenantId}`);
  if (local) {
    try { return JSON.parse(local); } catch (e) { /* ignore */ }
  }
  const defaults = tenantId === 'sham_sweets' ? SHAM_SWEETS_INVENTORY :
                   tenantId === 'gupta_sweets' ? GUPTA_SWEETS_INVENTORY :
                   tenantId === 'royal_dairy' ? ROYAL_DAIRY_INVENTORY : [];
  localStorage.setItem(`mithas_inventory_${tenantId}`, JSON.stringify(defaults));
  return defaults;
};

export const getProduction = (tenantId: string): ProductionLog[] => {
  const local = localStorage.getItem(`mithas_production_${tenantId}`);
  if (local) {
    try { return JSON.parse(local); } catch (e) { /* ignore */ }
  }
  const defaults = tenantId === 'sham_sweets' ? SHAM_SWEETS_PRODUCTION :
                   tenantId === 'gupta_sweets' ? GUPTA_SWEETS_PRODUCTION :
                   tenantId === 'royal_dairy' ? ROYAL_DAIRY_PRODUCTION : [];
  localStorage.setItem(`mithas_production_${tenantId}`, JSON.stringify(defaults));
  return defaults;
};

export const getCustomers = (tenantId: string): Customer[] => {
  const local = localStorage.getItem(`mithas_customers_${tenantId}`);
  if (local) {
    try { return JSON.parse(local); } catch (e) { /* ignore */ }
  }
  const defaults = tenantId === 'sham_sweets' ? SHAM_SWEETS_CUSTOMERS :
                   tenantId === 'gupta_sweets' ? GUPTA_SWEETS_CUSTOMERS :
                   tenantId === 'royal_dairy' ? ROYAL_DAIRY_CUSTOMERS : [];
  localStorage.setItem(`mithas_customers_${tenantId}`, JSON.stringify(defaults));
  return defaults;
};

export const getLedger = (tenantId: string): LedgerEntry[] => {
  const local = localStorage.getItem(`mithas_ledger_${tenantId}`);
  if (local) {
    try { return JSON.parse(local); } catch (e) { /* ignore */ }
  }
  const defaults = tenantId === 'sham_sweets' ? SHAM_SWEETS_LEDGER :
                   tenantId === 'gupta_sweets' ? GUPTA_SWEETS_LEDGER :
                   tenantId === 'royal_dairy' ? ROYAL_DAIRY_LEDGER : [];
  localStorage.setItem(`mithas_ledger_${tenantId}`, JSON.stringify(defaults));
  return defaults;
};

export const getPayments = (tenantId: string): PaymentLog[] => {
  const local = localStorage.getItem(`mithas_payments_${tenantId}`);
  if (local) {
    try { return JSON.parse(local); } catch (e) { /* ignore */ }
  }
  const defaults = tenantId === 'sham_sweets' ? SHAM_SWEETS_PAYMENTS :
                   tenantId === 'gupta_sweets' ? GUPTA_SWEETS_PAYMENTS :
                   tenantId === 'royal_dairy' ? ROYAL_DAIRY_PAYMENTS : [];
  localStorage.setItem(`mithas_payments_${tenantId}`, JSON.stringify(defaults));
  return defaults;
};

// State savers
export const saveProducts = (tenantId: string, items: Product[]) => {
  localStorage.setItem(`mithas_products_${tenantId}`, JSON.stringify(items));
};

export const saveInventory = (tenantId: string, items: InventoryItem[]) => {
  localStorage.setItem(`mithas_inventory_${tenantId}`, JSON.stringify(items));
};

export const saveProduction = (tenantId: string, items: ProductionLog[]) => {
  localStorage.setItem(`mithas_production_${tenantId}`, JSON.stringify(items));
};

export const saveCustomers = (tenantId: string, items: Customer[]) => {
  localStorage.setItem(`mithas_customers_${tenantId}`, JSON.stringify(items));
};

export const saveLedger = (tenantId: string, items: LedgerEntry[]) => {
  localStorage.setItem(`mithas_ledger_${tenantId}`, JSON.stringify(items));
};

export const savePayments = (tenantId: string, items: PaymentLog[]) => {
  localStorage.setItem(`mithas_payments_${tenantId}`, JSON.stringify(items));
};

// Global active store getter/setters
export const getActiveTenantId = (): string => {
  return localStorage.getItem('mithas_active_tenant') || 'sham_sweets';
};

export const setActiveTenantId = (id: string) => {
  localStorage.setItem('mithas_active_tenant', id);
};

export const getActiveRole = (): string => {
  return localStorage.getItem('mithas_active_role') || 'Owner';
};

export const setActiveRole = (role: string) => {
  localStorage.setItem('mithas_active_role', role);
};
