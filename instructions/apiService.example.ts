/**
 * Example usage of the API Service
 * This file shows how to integrate the API service into your app
 */

import { apiService } from './apiService';

// ==================== Authentication Examples ====================

// Login user
async function exampleLogin() {
  const response = await apiService.login('+233241234567', '1234');
  if (response.success && response.data) {
    // Store token for future requests
    apiService.setToken(response.data.token);
    console.log('Login successful!', response.data.user);
    return response.data.user;
  } else {
    console.error('Login failed:', response.error);
    return null;
  }
}

// Register new user
async function exampleRegister() {
  const response = await apiService.register({
    fullName: 'Ama Serwaa',
    phone: '+233241234567',
    email: 'ama@example.com',
    pin: '1234',
  });

  if (response.success) {
    console.log('Registration successful!');
    return response.data;
  } else {
    console.error('Registration failed:', response.error);
    return null;
  }
}

// ==================== User Data Examples ====================

// Get user balance
async function exampleGetBalance() {
  const response = await apiService.getBalance();
  if (response.success && response.data) {
    console.log('Balance:', response.data.balance);
    return response.data.balance;
  } else {
    console.error('Failed to get balance:', response.error);
    return 0;
  }
}

// Get user transactions
async function exampleGetTransactions() {
  const response = await apiService.getTransactions({
    limit: 20,
    offset: 0,
  });

  if (response.success && response.data) {
    console.log('Transactions:', response.data);
    return response.data;
  } else {
    console.error('Failed to get transactions:', response.error);
    return [];
  }
}

// ==================== Transaction Examples ====================

// Send money
async function exampleSendMoney() {
  const response = await apiService.sendMoney({
    phone: '+233241234567',
    amount: 50.00,
    note: 'For lunch',
  });

  if (response.success) {
    console.log('Money sent successfully!', response.data);
    return response.data;
  } else {
    console.error('Failed to send money:', response.error);
    return null;
  }
}

// Request money
async function exampleRequestMoney() {
  const response = await apiService.requestMoney({
    phone: '+233241234567',
    amount: 25.00,
    note: 'Split bill payment',
  });

  if (response.success) {
    console.log('Money request sent!', response.data);
    return response.data;
  } else {
    console.error('Failed to request money:', response.error);
    return null;
  }
}

// ==================== Merchant Examples ====================

// Get merchants
async function exampleGetMerchants() {
  const response = await apiService.getMerchants({
    category: 'Food',
    limit: 10,
  });

  if (response.success && response.data) {
    console.log('Merchants:', response.data);
    return response.data;
  } else {
    console.error('Failed to get merchants:', response.error);
    return [];
  }
}

// ==================== Integration with React ====================

// Example React hook for using the API
/*
import { useState, useEffect } from 'react';
import { apiService } from './services/apiService';

function useBalance() {
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchBalance() {
      setLoading(true);
      const response = await apiService.getBalance();
      
      if (response.success && response.data) {
        setBalance(response.data.balance);
        setError(null);
      } else {
        setError(response.error || 'Failed to load balance');
      }
      setLoading(false);
    }

    fetchBalance();
  }, []);

  return { balance, loading, error };
}

// Usage in component:
function BalanceCard() {
  const { balance, loading, error } = useBalance();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return <div>Balance: GHS {balance.toFixed(2)}</div>;
}
*/

// ==================== Error Handling ====================

// Comprehensive error handling example
async function exampleWithErrorHandling() {
  try {
    const response = await apiService.getProfile();

    if (response.success && response.data) {
      // Handle success
      console.log('Profile:', response.data);
      return response.data;
    } else {
      // Handle API error
      if (response.error?.includes('Unauthorized')) {
        // Token expired, redirect to login
        apiService.setToken(null);
        // Redirect to login screen
      } else {
        // Show error message to user
        alert(response.error || 'An error occurred');
      }
      return null;
    }
  } catch (error) {
    // Handle network or other errors
    console.error('Network error:', error);
    alert('Network error. Please check your connection.');
    return null;
  }
}

export {
  exampleLogin,
  exampleRegister,
  exampleGetBalance,
  exampleGetTransactions,
  exampleSendMoney,
  exampleRequestMoney,
  exampleGetMerchants,
  exampleWithErrorHandling,
};

