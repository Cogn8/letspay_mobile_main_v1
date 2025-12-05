
import type { Transaction, Merchant, User, Product, MenuItem } from './types';

export const MOCK_USER: User = {
  name: 'Ama Serwaa',
  phone: '+233 24 123 4567',
  avatarUrl: 'https://picsum.photos/seed/user_avatar/100/100',
  kycStatus: 'Verified',
};

export const MOCK_TRANSACTIONS: Transaction[] = [
  { id: '1', type: 'debit', amount: 50.00, description: 'Payment to Koforidua Market', party: 'Koforidua Market', date: '2024-07-28', status: 'completed' },
  { id: '2', type: 'credit', amount: 200.00, description: 'Received from Kofi Mensah', party: 'Kofi Mensah', date: '2024-07-27', status: 'completed' },
  { id: '3', type: 'debit', amount: 25.50, description: 'Bolt Ride', party: 'Bolt', date: '2024-07-26', status: 'completed' },
  { id: '4', type: 'debit', amount: 15.00, description: 'Airtime Top-up', party: 'MTN Ghana', date: '2024-07-25', status: 'completed' },
  { id: '5', type: 'credit', amount: 500.00, description: 'July Salary', party: 'My Employer Inc.', date: '2024-07-25', status: 'completed' },
  { id: '6', type: 'debit', amount: 100.00, description: 'Send Money to Ama', party: 'Ama Serwaa', date: '2024-07-29', status: 'pending' },
  { id: '7', type: 'credit', amount: 75.00, description: 'Request from Kwame', party: 'Kwame Asante', date: '2024-07-29', status: 'pending' },
  { id: '8', type: 'debit', amount: 200.00, description: 'Payment to Papaye', party: 'Papaye Fast Foods', date: '2024-07-28', status: 'failed' },
  { id: '9', type: 'debit', amount: 30.00, description: 'Data Bundle Purchase', party: 'MTN Ghana', date: '2024-07-24', status: 'completed' },
  { id: '10', type: 'credit', amount: 150.00, description: 'Split Bill Payment', party: 'Kofi Mensah', date: '2024-07-23', status: 'completed' },
  { id: '11', type: 'debit', amount: 45.00, description: 'ECG Prepaid', party: 'ECG', date: '2024-07-22', status: 'failed' },
  { id: '12', type: 'credit', amount: 300.00, description: 'Received from Abena', party: 'Abena Osei', date: '2024-07-21', status: 'pending' },
];

export const MOCK_MERCHANTS: Merchant[] = [
  { id: 'm1', name: 'Papaye Fast Foods', category: 'Food', logoUrl: 'https://picsum.photos/seed/papaye/100/100', rating: 4.5 },
  { id: 'm2', name: 'Melcom', category: 'Shopping', logoUrl: 'https://picsum.photos/seed/melcom/100/100', rating: 4.2 },
  { id: 'm3', name: 'Goil Fuel Station', category: 'Transport', logoUrl: 'https://picsum.photos/seed/goil/100/100', rating: 4.0 },
  { id: 'm4', name: 'ECG Prepaid', category: 'Utilities', logoUrl: 'https://picsum.photos/seed/ecg/100/100', rating: 3.8 },
  { id: 'm5', name: 'Jumia Food', category: 'Food', logoUrl: 'https://picsum.photos/seed/jumia/100/100', rating: 4.6 },
  { id: 'm6', name: 'Starbites', category: 'Food', logoUrl: 'https://picsum.photos/seed/starbites/100/100', rating: 4.8 },
  { id: 'm7', name: 'Shoprite', category: 'Retail', logoUrl: 'https://picsum.photos/seed/shoprite/100/100', rating: 4.7 },
  { id: 'm8', name: 'Game Stores', category: 'Retail', logoUrl: 'https://picsum.photos/seed/game/100/100', rating: 4.4 },
  { id: 'm9', name: 'MaxMart', category: 'Retail', logoUrl: 'https://picsum.photos/seed/maxmart/100/100', rating: 4.3 },
];

export const MOCK_PRODUCTS: Product[] = [
  // Shoprite Products
  { id: 'p1', name: 'Rice (5kg)', description: 'Premium long grain rice', price: 45.00, imageUrl: 'https://picsum.photos/seed/rice/200/200', merchantId: 'm7', category: 'Groceries', inStock: true },
  { id: 'p2', name: 'Cooking Oil (2L)', description: 'Vegetable cooking oil', price: 25.00, imageUrl: 'https://picsum.photos/seed/oil/200/200', merchantId: 'm7', category: 'Groceries', inStock: true },
  { id: 'p3', name: 'Sugar (1kg)', description: 'Granulated white sugar', price: 8.50, imageUrl: 'https://picsum.photos/seed/sugar/200/200', merchantId: 'm7', category: 'Groceries', inStock: true },
  { id: 'p4', name: 'Toilet Paper (4-pack)', description: 'Soft 2-ply toilet paper', price: 15.00, imageUrl: 'https://picsum.photos/seed/tissue/200/200', merchantId: 'm7', category: 'Household', inStock: true },
  { id: 'p5', name: 'Detergent (2kg)', description: 'Laundry detergent powder', price: 22.00, imageUrl: 'https://picsum.photos/seed/detergent/200/200', merchantId: 'm7', category: 'Household', inStock: true },
  
  // Game Stores Products
  { id: 'p6', name: 'Wireless Mouse', description: 'Ergonomic wireless mouse', price: 85.00, imageUrl: 'https://picsum.photos/seed/mouse/200/200', merchantId: 'm8', category: 'Electronics', inStock: true },
  { id: 'p7', name: 'USB Cable', description: 'USB-C charging cable', price: 15.00, imageUrl: 'https://picsum.photos/seed/cable/200/200', merchantId: 'm8', category: 'Electronics', inStock: true },
  { id: 'p8', name: 'Phone Case', description: 'Protective phone case', price: 35.00, imageUrl: 'https://picsum.photos/seed/case/200/200', merchantId: 'm8', category: 'Accessories', inStock: true },
  { id: 'p9', name: 'Power Bank (10000mAh)', description: 'Portable power bank', price: 120.00, imageUrl: 'https://picsum.photos/seed/powerbank/200/200', merchantId: 'm8', category: 'Electronics', inStock: true },
  
  // MaxMart Products
  { id: 'p10', name: 'Bread (Loaf)', description: 'Fresh white bread', price: 5.00, imageUrl: 'https://picsum.photos/seed/bread/200/200', merchantId: 'm9', category: 'Bakery', inStock: true },
  { id: 'p11', name: 'Milk (1L)', description: 'Fresh whole milk', price: 12.00, imageUrl: 'https://picsum.photos/seed/milk/200/200', merchantId: 'm9', category: 'Dairy', inStock: true },
  { id: 'p12', name: 'Eggs (Tray)', description: 'Fresh chicken eggs', price: 18.00, imageUrl: 'https://picsum.photos/seed/eggs/200/200', merchantId: 'm9', category: 'Dairy', inStock: true },
  { id: 'p13', name: 'Chicken (1kg)', description: 'Fresh whole chicken', price: 45.00, imageUrl: 'https://picsum.photos/seed/chicken/200/200', merchantId: 'm9', category: 'Meat', inStock: true },
];

export const MOCK_MENU_ITEMS: MenuItem[] = [
  // Papaye Fast Foods Menu
  { id: 'menu1', name: 'Jollof Rice', description: 'Spiced rice with chicken or beef', price: 25.00, imageUrl: 'https://picsum.photos/seed/jollof/200/200', category: 'Main Dishes', merchantId: 'm1' },
  { id: 'menu2', name: 'Banku & Tilapia', description: 'Fermented corn dough with grilled tilapia', price: 30.00, imageUrl: 'https://picsum.photos/seed/banku/200/200', category: 'Main Dishes', merchantId: 'm1' },
  { id: 'menu3', name: 'Fried Rice & Chicken', description: 'Fried rice with grilled chicken', price: 28.00, imageUrl: 'https://picsum.photos/seed/friedrice/200/200', category: 'Main Dishes', merchantId: 'm1' },
  { id: 'menu4', name: 'Fufu & Light Soup', description: 'Pounded cassava with light soup and meat', price: 32.00, imageUrl: 'https://picsum.photos/seed/fufu/200/200', category: 'Main Dishes', merchantId: 'm1' },
  { id: 'menu5', name: 'Chicken Wings (6pcs)', description: 'Spicy fried chicken wings', price: 18.00, imageUrl: 'https://picsum.photos/seed/wings/200/200', category: 'Sides', merchantId: 'm1' },
  { id: 'menu6', name: 'Soft Drink', description: 'Coca Cola, Fanta, or Sprite', price: 5.00, category: 'Beverages', merchantId: 'm1' },
  
  // Jumia Food Menu
  { id: 'menu7', name: 'Pizza (Medium)', description: 'Cheese, pepperoni, or veggie', price: 45.00, imageUrl: 'https://picsum.photos/seed/pizza/200/200', category: 'Main Dishes', merchantId: 'm5' },
  { id: 'menu8', name: 'Burger & Fries', description: 'Beef burger with french fries', price: 35.00, imageUrl: 'https://picsum.photos/seed/burger/200/200', category: 'Main Dishes', merchantId: 'm5' },
  { id: 'menu9', name: 'Chicken Shawarma', description: 'Grilled chicken wrap with vegetables', price: 28.00, imageUrl: 'https://picsum.photos/seed/shawarma/200/200', category: 'Main Dishes', merchantId: 'm5' },
  { id: 'menu10', name: 'Salad Bowl', description: 'Fresh mixed vegetables salad', price: 22.00, imageUrl: 'https://picsum.photos/seed/salad/200/200', category: 'Sides', merchantId: 'm5' },
  
  // Starbites Menu
  { id: 'menu11', name: 'Coffee (Regular)', description: 'Hot or iced coffee', price: 8.00, imageUrl: 'https://picsum.photos/seed/coffee/200/200', category: 'Beverages', merchantId: 'm6' },
  { id: 'menu12', name: 'Cappuccino', description: 'Espresso with steamed milk', price: 12.00, imageUrl: 'https://picsum.photos/seed/cappuccino/200/200', category: 'Beverages', merchantId: 'm6' },
  { id: 'menu13', name: 'Sandwich', description: 'Chicken, tuna, or veggie sandwich', price: 15.00, imageUrl: 'https://picsum.photos/seed/sandwich/200/200', category: 'Main Dishes', merchantId: 'm6' },
  { id: 'menu14', name: 'Pastries', description: 'Assorted pastries and cakes', price: 10.00, imageUrl: 'https://picsum.photos/seed/pastry/200/200', category: 'Desserts', merchantId: 'm6' },
];
