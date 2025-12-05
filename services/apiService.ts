/**
 * API Service for Let's Pay App
 * Connects to the web portal backend API
 */

const API_BASE_URL = process.env.VITE_API_BASE_URL || process.env.API_BASE_URL || 'https://api.letspay.gh/api/v1';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

interface ApiError {
  message: string;
  code?: string;
  status?: number;
}

class ApiService {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl.replace(/\/$/, ''); // Remove trailing slash
  }

  /**
   * Set authentication token
   */
  setToken(token: string | null) {
    this.token = token;
    if (token) {
      // Store token in localStorage for persistence
      if (typeof window !== 'undefined') {
        localStorage.setItem('letspay_token', token);
      }
    } else {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('letspay_token');
      }
    }
  }

  /**
   * Get stored token
   */
  getToken(): string | null {
    if (this.token) return this.token;
    if (typeof window !== 'undefined') {
      return localStorage.getItem('letspay_token');
    }
    return null;
  }

  /**
   * Make HTTP request
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
    const token = this.getToken();

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        return {
          success: false,
          error: data.message || data.error || `HTTP ${response.status}`,
        };
      }

      return {
        success: true,
        data: data.data || data,
        message: data.message,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error occurred',
      };
    }
  }

  // ==================== Authentication ====================

  /**
   * Login user
   */
  async login(phone: string, pin: string): Promise<ApiResponse<{ token: string; user: any }>> {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phone, pin }),
    });
  }

  /**
   * Register new user
   */
  async register(data: {
    fullName: string;
    phone: string;
    email?: string;
    pin: string;
  }): Promise<ApiResponse<{ user: any }>> {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Verify phone number with OTP
   */
  async verifyPhone(phone: string, code: string): Promise<ApiResponse<{ verified: boolean }>> {
    return this.request('/auth/verify-phone', {
      method: 'POST',
      body: JSON.stringify({ phone, code }),
    });
  }

  /**
   * Send OTP to phone
   */
  async sendOTP(phone: string): Promise<ApiResponse<{ sent: boolean }>> {
    return this.request('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    });
  }

  // ==================== User ====================

  /**
   * Get current user profile
   */
  async getProfile(): Promise<ApiResponse<any>> {
    return this.request('/user/profile');
  }

  /**
   * Update user profile
   */
  async updateProfile(data: Partial<any>): Promise<ApiResponse<any>> {
    return this.request('/user/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * Get user balance
   */
  async getBalance(): Promise<ApiResponse<{ balance: number }>> {
    return this.request('/user/balance');
  }

  /**
   * Submit KYC information
   */
  async submitKYC(kycData: any): Promise<ApiResponse<{ status: string }>> {
    return this.request('/user/kyc', {
      method: 'POST',
      body: JSON.stringify(kycData),
    });
  }

  // ==================== Transactions ====================

  /**
   * Get user transactions
   */
  async getTransactions(params?: {
    limit?: number;
    offset?: number;
    type?: 'credit' | 'debit';
    status?: string;
  }): Promise<ApiResponse<any[]>> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.offset) queryParams.append('offset', params.offset.toString());
    if (params?.type) queryParams.append('type', params.type);
    if (params?.status) queryParams.append('status', params.status);

    const query = queryParams.toString();
    return this.request(`/transactions${query ? `?${query}` : ''}`);
  }

  /**
   * Send money to another user
   */
  async sendMoney(data: {
    phone: string;
    amount: number;
    note?: string;
  }): Promise<ApiResponse<{ transaction: any }>> {
    return this.request('/transactions/send', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Request money from another user
   */
  async requestMoney(data: {
    phone: string;
    amount: number;
    note?: string;
  }): Promise<ApiResponse<{ request: any }>> {
    return this.request('/transactions/request', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Add funds to wallet
   */
  async addFunds(data: {
    amount: number;
    method: string;
  }): Promise<ApiResponse<{ transaction: any }>> {
    return this.request('/transactions/add-funds', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Withdraw funds
   */
  async withdraw(data: {
    amount: number;
    bankAccount?: string;
    mobileMoney?: string;
  }): Promise<ApiResponse<{ transaction: any }>> {
    return this.request('/transactions/withdraw', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // ==================== Merchants ====================

  /**
   * Get list of merchants
   */
  async getMerchants(params?: {
    category?: string;
    limit?: number;
    offset?: number;
  }): Promise<ApiResponse<any[]>> {
    const queryParams = new URLSearchParams();
    if (params?.category) queryParams.append('category', params.category);
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.offset) queryParams.append('offset', params.offset.toString());

    const query = queryParams.toString();
    return this.request(`/merchants${query ? `?${query}` : ''}`);
  }

  /**
   * Get merchant details
   */
  async getMerchant(merchantId: string): Promise<ApiResponse<any>> {
    return this.request(`/merchants/${merchantId}`);
  }

  /**
   * Get merchant menu items
   */
  async getMerchantMenu(merchantId: string): Promise<ApiResponse<any[]>> {
    return this.request(`/merchants/${merchantId}/menu`);
  }

  /**
   * Get merchant products
   */
  async getMerchantProducts(merchantId: string): Promise<ApiResponse<any[]>> {
    return this.request(`/merchants/${merchantId}/products`);
  }

  // ==================== Split Bills ====================

  /**
   * Create split bill
   */
  async createSplitBill(data: {
    restaurant: string;
    totalAmount: number;
    items: any[];
    friends: any[];
    splitMethod: string;
    billImageUrl?: string;
  }): Promise<ApiResponse<{ splitBill: any }>> {
    return this.request('/split-bills', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Get split bills
   */
  async getSplitBills(): Promise<ApiResponse<any[]>> {
    return this.request('/split-bills');
  }

  /**
   * Get split bill details
   */
  async getSplitBill(billId: string): Promise<ApiResponse<any>> {
    return this.request(`/split-bills/${billId}`);
  }

  /**
   * Process bill image with OCR
   */
  async processBillImage(imageBase64: string): Promise<ApiResponse<{
    restaurant: string;
    items: any[];
    totalAmount: number;
  }>> {
    return this.request('/split-bills/process-image', {
      method: 'POST',
      body: JSON.stringify({ image: imageBase64 }),
    });
  }

  // ==================== Vouchers ====================

  /**
   * Create shopping voucher
   */
  async createVoucher(data: {
    merchantId: string;
    items: any[];
    totalAmount: number;
    recipientName: string;
    recipientPhone: string;
  }): Promise<ApiResponse<{ voucher: any }>> {
    return this.request('/vouchers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Get user vouchers
   */
  async getVouchers(): Promise<ApiResponse<any[]>> {
    return this.request('/vouchers');
  }

  /**
   * Redeem voucher
   */
  async redeemVoucher(voucherCode: string): Promise<ApiResponse<{ voucher: any }>> {
    return this.request(`/vouchers/${voucherCode}/redeem`, {
      method: 'POST',
    });
  }

  // ==================== Utilities ====================

  /**
   * Buy airtime/data bundle
   */
  async buyAirtime(data: {
    phone: string;
    network: string;
    amount: number;
    type: 'airtime' | 'data' | 'callCredit';
    bundle?: string;
  }): Promise<ApiResponse<{ transaction: any }>> {
    return this.request('/utilities/buy-airtime', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Pay utility bill
   */
  async payUtility(data: {
    provider: string;
    accountNumber: string;
    amount: number;
    type: string;
  }): Promise<ApiResponse<{ transaction: any }>> {
    return this.request('/utilities/pay-bill', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // ==================== QR Code ====================

  /**
   * Generate QR code for payment
   */
  async generateQRCode(data: {
    amount?: number;
    note?: string;
  }): Promise<ApiResponse<{ qrCode: string }>> {
    return this.request('/qr/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Scan and process QR code
   */
  async scanQRCode(qrData: string): Promise<ApiResponse<{
    type: string;
    data: any;
  }>> {
    return this.request('/qr/scan', {
      method: 'POST',
      body: JSON.stringify({ qrData }),
    });
  }
}

// Export singleton instance
export const apiService = new ApiService();

// Also export class for custom instances
export default ApiService;

