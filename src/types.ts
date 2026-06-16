export type UserRole = 'Owner' | 'Manager' | 'Cashier' | 'Production Staff' | 'Delivery Staff';

export interface Tenant {
  id: string;
  name: string;
  gst?: string;
  address?: string;
  phone?: string;
}

export interface UserProfile {
  id: string;
  tenantId: string;
  name: string;
  role: UserRole;
  email: string;
}

export interface Product {
  id: string;
  tenantId: string;
  name: string;
  category: string;
  sku: string;
  costPrice: number;
  sellingPrice: number;
  unit: string; // e.g. kg, L, piece, box
  shelfLife: number; // in days
}

export interface InventoryItem {
  id: string;
  tenantId: string;
  name: string; // e.g. "Milk", "Sugar", "Khoya", "Ghee", "Dry Fruits", "Packaging"
  category: 'Raw Material' | 'Packaging';
  quantity: number;
  unit: string; // e.g. L, kg, box
  reorderLevel: number;
  expiryDate?: string; // ISO date
}

export interface ProductionLog {
  id: string;
  tenantId: string;
  productId: string;
  productName: string;
  plannedQty: number;
  actualQty: number;
  unit: string;
  productionCost: number;
  productionDate: string; // ISO date
  category: 'Milk Production' | 'Paneer Production' | 'Dahi Production' | 'Sweet Production';
  status: 'Planned' | 'Cooking' | 'Setting' | 'Done';
}

export interface Customer {
  id: string;
  tenantId: string;
  restaurantName: string;
  contactPerson: string;
  phone: string;
  address: string;
  gst: string;
  creditLimit: number;
  creditDays: number;
}

export interface LedgerEntry {
  id: string;
  tenantId: string;
  customerId: string;
  customerName: string;
  itemName: string;
  quantity: number;
  unit: string;
  rate: number;
  amount: number;
  date: string; // ISO date
  paymentStatus: 'Paid' | 'Unpaid' | 'Partial';
  outstandingAmount: number;
}

export interface PaymentLog {
  id: string;
  tenantId: string;
  ledgerEntryId: string;
  customerName: string;
  amount: number;
  paymentMethod: 'Cash' | 'UPI' | 'Bank Transfer' | 'Cheque';
  date: string; // ISO date
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  date: string;
}
