# Project Structure Guide

This document explains the organization of the Let's Pay mobile app source code to help you navigate and make changes easily.

## 📁 Directory Structure

```
letspayapp/
│
├── 📂 components/              # Reusable UI Components
│   ├── Button.tsx             # Button component
│   ├── Card.tsx               # Card container component
│   ├── Input.tsx              # Input field component
│   ├── Modal.tsx              # Modal dialog component
│   └── icons.tsx              # Icon components
│
├── 📂 services/                # External Services & API Integration
│   ├── apiService.ts          # Main API service for backend communication
│   └── geminiService.ts       # Gemini AI service for financial tips
│
├── 📂 public/                  # Static Assets (Publicly Accessible)
│   └── images/
│       └── onboarding/        # Onboarding screen images
│
├── 📂 src/                     # Source Assets (Imported in Code)
│   └── assets/
│       └── images/            # Images imported via import statements
│
├── 📂 instructions/            # Documentation & Setup Guides
│   ├── ENV_SETUP.md
│   ├── WEB_PORTAL_INTEGRATION.md
│   ├── QUICK_START.md
│   ├── RUN_ON_MOBILE.md
│   ├── APK_BUILD_GUIDE.md
│   ├── ASSETS_GUIDE.md
│   ├── SETUP_COMPLETE.md
│   ├── apiService.example.ts  # Example API usage code
│   └── PROJECT_STRUCTURE.md   # This file
│
├── 📂 android/                 # Android Native Project
│   └── app/                   # Android app configuration
│       ├── build.gradle
│       └── src/
│
├── 📄 App.tsx                  # Main Application Component
├── 📄 types.ts                 # TypeScript Type Definitions
├── 📄 constants.ts             # App Constants & Mock Data
├── 📄 index.tsx                # Application Entry Point
├── 📄 index.html               # HTML Template
├── 📄 index.css                # Global Styles
│
├── ⚙️ package.json             # Dependencies & Scripts
├── ⚙️ tsconfig.json            # TypeScript Configuration
├── ⚙️ vite.config.ts           # Vite Build Configuration
├── ⚙️ capacitor.config.ts      # Capacitor Mobile Configuration
│
└── 📄 README.md                # Main Project Documentation
```

## 📝 Key Files Explained

### Core Application Files

#### `App.tsx`
- **Purpose**: Main application component containing all screens and logic
- **What's inside**: 
  - Authentication flows (login, signup, verification)
  - Main wallet dashboard
  - Transaction management
  - Merchant browsing
  - Split bill functionality
  - Shopping vouchers
- **When to modify**: Add new features, update UI, change navigation flow

#### `types.ts`
- **Purpose**: TypeScript type definitions
- **What's inside**: Interfaces for User, Transaction, Merchant, Product, etc.
- **When to modify**: Add new data structures, update existing types

#### `constants.ts`
- **Purpose**: Mock data and constant values
- **What's inside**: MOCK_USER, MOCK_TRANSACTIONS, MOCK_MERCHANTS, etc.
- **When to modify**: Update mock data for testing, add new constants

### Services

#### `services/apiService.ts`
- **Purpose**: Communication with backend API
- **Key methods**:
  - `login()`, `register()` - Authentication
  - `getBalance()`, `getTransactions()` - User data
  - `sendMoney()`, `requestMoney()` - Transactions
  - `getMerchants()` - Merchant data
- **When to modify**: Add new API endpoints, update API communication logic

#### `services/geminiService.ts`
- **Purpose**: AI-powered financial tips
- **When to modify**: Change AI model, update prompts

### Components

All reusable UI components are in `components/`:
- Use these components across the app
- Keep components simple and focused on single responsibility
- Pass props for customization

### Configuration Files

#### `package.json`
- Lists all dependencies
- Contains npm scripts for building, running, etc.
- **Modify when**: Adding new packages

#### `vite.config.ts`
- Vite bundler configuration
- Environment variable setup
- **Modify when**: Changing build settings, adding plugins

#### `capacitor.config.ts`
- Mobile app configuration
- App ID, name, plugins
- **Modify when**: Changing app details, adding Capacitor plugins

## 🔧 Making Changes

### Adding a New Feature

1. **Define Types** (if needed)
   - Add interfaces to `types.ts`

2. **Create Components** (if needed)
   - Add reusable components to `components/`

3. **Add API Methods** (if backend needed)
   - Add methods to `services/apiService.ts`

4. **Implement Feature**
   - Add code to `App.tsx` or create new component

5. **Update Constants** (if mock data needed)
   - Add to `constants.ts` for testing

### Modifying Existing Features

1. **Find the relevant section** in `App.tsx`
2. **Check types** in `types.ts` if changing data structures
3. **Update API calls** in `services/apiService.ts` if backend changes needed
4. **Test thoroughly** on both web and mobile

### Adding New Screens

1. Add screen state to `App.tsx` (e.g., `const [screen, setScreen] = useState(...)`)
2. Create screen UI component
3. Add navigation logic
4. Update routing in the render section

## 📦 File Organization Best Practices

### Where to Put New Files

- **New Components**: `components/YourComponent.tsx`
- **New Services**: `services/yourService.ts`
- **New Types**: Add to `types.ts` (unless creating a large types file, then `types/yourTypes.ts`)
- **New Utilities**: `utils/yourUtil.ts` (create folder if needed)
- **New Hooks**: `hooks/useYourHook.ts` (create folder if needed)
- **New Assets**: `public/` for static, `src/assets/` for imported

### Naming Conventions

- **Components**: PascalCase (e.g., `UserProfile.tsx`)
- **Services/Utils**: camelCase (e.g., `apiService.ts`)
- **Types/Interfaces**: PascalCase (e.g., `User`, `Transaction`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `MOCK_USER`)

## 🔍 Finding Code

### Common Locations

- **Login/Signup**: `App.tsx` - search for "login" or "signup"
- **Dashboard**: `App.tsx` - search for "BalanceCard" or "QuickActions"
- **Transactions**: `App.tsx` - search for "TransactionItem" or "getTransactions"
- **Merchants**: `App.tsx` - search for "Merchant" or "merchants"
- **Split Bills**: `App.tsx` - search for "SplitBill"
- **API Calls**: `services/apiService.ts`
- **Mock Data**: `constants.ts`

### Search Tips

- Use your IDE's "Find in Files" feature
- Search by component name, function name, or feature keyword
- Check `types.ts` first to understand data structures

## 🧹 Code Organization Tips

1. **Keep Components Small**: Break down large components into smaller ones
2. **Extract Reusable Logic**: Move shared logic to services or utils
3. **Use TypeScript**: Leverage types for better code quality
4. **Comment Complex Logic**: Add comments for non-obvious code
5. **Consistent Formatting**: Follow existing code style

## 📚 Related Documentation

- See other files in `instructions/` folder for specific guides
- `WEB_PORTAL_INTEGRATION.md` for backend integration
- `ENV_SETUP.md` for environment configuration

