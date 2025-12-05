# Web Portal Integration Guide

This guide explains how to connect your mobile app to the Let's Pay web portal backend.

## Overview

There are two main ways to link the mobile app with your web portal:

1. **API Integration** - Connect to backend APIs for data and transactions
2. **Remote App Loading** - Load the app from a hosted URL (advanced)

## Option 1: API Integration (Recommended)

This is the standard approach where the mobile app communicates with your web portal's backend API.

### Step 1: Set Up Environment Variables

Create a `.env` file in the project root:

```bash
# Your web portal API base URL
VITE_API_BASE_URL=https://api.letspay.gh/api/v1

# Gemini API Key (for financial tips)
GEMINI_API_KEY=your_gemini_api_key_here
```

**Important:** Replace `https://api.letspay.gh/api/v1` with your actual API endpoint URL.

### Step 2: Backend API Requirements

Your web portal backend should implement the following endpoints:

#### Authentication
- `POST /auth/login` - Login with phone and PIN
- `POST /auth/register` - Register new user
- `POST /auth/verify-phone` - Verify phone with OTP
- `POST /auth/send-otp` - Send OTP to phone

#### User
- `GET /user/profile` - Get user profile
- `PUT /user/profile` - Update user profile
- `GET /user/balance` - Get account balance
- `POST /user/kyc` - Submit KYC information

#### Transactions
- `GET /transactions` - Get user transactions
- `POST /transactions/send` - Send money
- `POST /transactions/request` - Request money
- `POST /transactions/add-funds` - Add funds to wallet
- `POST /transactions/withdraw` - Withdraw funds

#### Merchants
- `GET /merchants` - Get list of merchants
- `GET /merchants/:id` - Get merchant details
- `GET /merchants/:id/menu` - Get merchant menu
- `GET /merchants/:id/products` - Get merchant products

#### Split Bills
- `GET /split-bills` - Get split bills
- `POST /split-bills` - Create split bill
- `GET /split-bills/:id` - Get split bill details
- `POST /split-bills/process-image` - Process bill image with OCR

#### Vouchers
- `GET /vouchers` - Get user vouchers
- `POST /vouchers` - Create voucher
- `POST /vouchers/:code/redeem` - Redeem voucher

#### Utilities
- `POST /utilities/buy-airtime` - Buy airtime/data
- `POST /utilities/pay-bill` - Pay utility bill

#### QR Code
- `POST /qr/generate` - Generate payment QR code
- `POST /qr/scan` - Scan and process QR code

### Step 3: API Response Format

All API endpoints should return responses in this format:

```json
{
  "success": true,
  "data": { ... },
  "message": "Optional success message"
}
```

For errors:
```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

### Step 4: Using the API Service

The API service is already set up in `services/apiService.ts`. Here's how to use it:

```typescript
import { apiService } from './services/apiService';

// Login
const loginResponse = await apiService.login(phone, pin);
if (loginResponse.success && loginResponse.data) {
  apiService.setToken(loginResponse.data.token);
  // Store user data
}

// Get balance
const balanceResponse = await apiService.getBalance();
if (balanceResponse.success) {
  const balance = balanceResponse.data?.balance;
}

// Send money
const sendResponse = await apiService.sendMoney({
  phone: '+233241234567',
  amount: 50.00,
  note: 'For lunch'
});
```

### Step 5: Update Your App Code

Replace mock data with API calls. For example, in `App.tsx`:

```typescript
// Instead of:
const [balance] = useState<number>(1250.75);
const [transactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);

// Use:
const [balance, setBalance] = useState<number>(0);
const [transactions, setTransactions] = useState<Transaction[]>([]);

useEffect(() => {
  // Load balance
  apiService.getBalance().then(res => {
    if (res.success && res.data) {
      setBalance(res.data.balance);
    }
  });

  // Load transactions
  apiService.getTransactions().then(res => {
    if (res.success && res.data) {
      setTransactions(res.data);
    }
  });
}, []);
```

## Option 2: Remote App Loading (Advanced)

If you want to host the entire app on your web portal and have the mobile app load from there:

### Step 1: Build and Host the App

1. Build the app:
   ```bash
   npm run build
   ```

2. Upload the `dist` folder contents to your web server (e.g., `https://app.letspay.gh`)

### Step 2: Configure Capacitor

Update `capacitor.config.ts`:

```typescript
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.letspay.app',
  appName: "Let's Pay",
  webDir: 'dist',
  server: {
    // Production: Load from remote URL
    url: 'https://app.letspay.gh',
    cleartext: false // Use HTTPS in production
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: "#000033",
      androidSplashResourceName: "splash",
      androidScaleType: "CENTER_CROP",
      showSpinner: false,
    }
  }
};

export default config;
```

### Step 3: Sync and Build

```bash
npx cap sync
npm run cap:android  # or cap:ios
```

**Note:** For development, you can use a local URL:
```typescript
server: {
  url: 'http://YOUR_LOCAL_IP:3000',
  cleartext: true // Required for HTTP in development
}
```

## Testing the Integration

### Test API Connection

1. Start your backend API server
2. Update `.env` with the correct API URL
3. Test API calls:
   ```typescript
   import { apiService } from './services/apiService';
   
   // Test connection
   apiService.getBalance().then(res => {
     console.log('API Response:', res);
   });
   ```

### Test Remote Loading

1. Host your built app on a web server
2. Update `capacitor.config.ts` with the server URL
3. Run `npx cap sync`
4. Build and run the app - it should load from your server

## Security Considerations

1. **HTTPS Only**: Always use HTTPS in production
2. **Token Storage**: Tokens are stored in localStorage - consider using secure storage plugins
3. **API Keys**: Never commit `.env` files to version control
4. **CORS**: Configure CORS on your backend to allow mobile app requests
5. **Rate Limiting**: Implement rate limiting on your backend API

## Troubleshooting

### API Connection Issues

- Check that `VITE_API_BASE_URL` is set correctly
- Verify CORS settings on your backend
- Check network connectivity on device
- Review browser console for error messages

### Remote Loading Issues

- Ensure the server URL is accessible from the device
- Check that HTTPS is properly configured
- Verify SSL certificate is valid
- For Android, may need to configure network security config

## Next Steps

1. Set up your backend API endpoints
2. Configure environment variables
3. Update app code to use API service instead of mocks
4. Test thoroughly on devices
5. Deploy to production

For questions or issues, refer to the API service documentation in `services/apiService.ts`.

