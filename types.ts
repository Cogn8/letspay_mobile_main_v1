
export interface User {
  name: string;
  phone: string;
  avatarUrl: string;
  kycStatus: 'Verified' | 'Pending' | 'Unverified';
}

export interface Transaction {
  id: string;
  type: 'credit' | 'debit';
  amount: number;
  description: string;
  date: string;
  party: string;
  status: 'pending' | 'completed' | 'failed';
}

export interface Merchant {
  id: string;
  name: string;
  category: 'Food' | 'Transport' | 'Shopping' | 'Utilities' | 'Retail';
  logoUrl: string;
  rating: number;
}

// Menu Types
export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl?: string;
  category: string;
  merchantId: string;
}

// Shopping Voucher Types
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  merchantId: string;
  category: string;
  inStock: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Voucher {
  id: string;
  code: string;
  qrCode: string;
  merchantId: string;
  merchantName: string;
  items: CartItem[];
  totalAmount: number;
  recipientName: string;
  recipientPhone: string;
  senderName: string;
  status: 'pending' | 'redeemed' | 'expired';
  createdAt: string;
  redeemedAt?: string;
}

export type ModalType = 'send' | 'request' | 'split' | 'addFunds' | 'withdraw' | 'merchant' | 'profile' | 'scan' | 'transactions' | null;

// Split Bill Types
export interface BillItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  assignedTo: string[]; // Friend IDs
}

export interface SplitBillFriend {
  id: string;
  name: string;
  phone: string;
  avatarUrl?: string;
  isInApp: boolean; // Whether they have the app
  amountOwed: number;
  paymentStatus: 'pending' | 'paid' | 'overdue';
  paymentLink?: string; // For external users
}

export type SplitMethod = 'equal' | 'item-based' | 'custom';

export interface SplitBill {
  id: string;
  restaurant: string;
  totalAmount: number;
  items: BillItem[];
  friends: SplitBillFriend[];
  splitMethod: SplitMethod;
  status: 'draft' | 'pending' | 'completed' | 'cancelled';
  createdAt: string;
  billImageUrl?: string;
}