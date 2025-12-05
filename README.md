# Let's Pay Mobile App

A modern digital wallet application for Ghanaians, enabling seamless person-to-person payments, bill splitting, and merchant services.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- For mobile development: Android Studio (for Android) or Xcode (for iOS)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Create a `.env` file in the project root (see `instructions/ENV_SETUP.md` for details):
   ```bash
   VITE_API_BASE_URL=https://api.letspay.gh/api/v1
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

## 📁 Project Structure

```
letspayapp/
├── components/          # Reusable UI components
├── services/            # API services and external integrations
├── public/              # Static assets (images, icons)
├── instructions/        # Setup and documentation guides
├── android/             # Android native project
├── App.tsx              # Main application component
├── types.ts             # TypeScript type definitions
├── constants.ts         # App constants and mock data
├── capacitor.config.ts  # Capacitor configuration
└── vite.config.ts       # Vite build configuration
```

## 📚 Documentation

All setup guides and instructions are located in the `instructions/` folder. See **[instructions/README.md](instructions/README.md)** for the complete documentation index.

**Quick Links:**
- **[Project Structure](instructions/PROJECT_STRUCTURE.md)** - Understand the codebase organization
- **[Environment Setup](instructions/ENV_SETUP.md)** - Configure environment variables
- **[Web Portal Integration](instructions/WEB_PORTAL_INTEGRATION.md)** - Connect to backend API
- **[Run on Mobile](instructions/RUN_ON_MOBILE.md)** - Deploy to Android/iOS devices
- **[Quick Start](instructions/QUICK_START.md)** - Getting started guide

## 🛠️ Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run cap:sync` - Build and sync with Capacitor
- `npm run cap:android` - Open Android Studio
- `npm run cap:ios` - Open Xcode
- `npm run cap:run:android` - Build and run on Android
- `npm run cap:run:ios` - Build and run on iOS

## 🔧 Development

### Key Technologies
- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Capacitor** - Cross-platform mobile runtime
- **Tailwind CSS** - Styling (via inline classes)

### Main Files
- `App.tsx` - Main application component with all features
- `services/apiService.ts` - Backend API integration service
- `types.ts` - TypeScript interfaces and types
- `constants.ts` - Mock data and constants

## 🔗 Integration with Web Portal

The app is configured to connect to your web portal backend. See `instructions/WEB_PORTAL_INTEGRATION.md` for detailed integration instructions.

**Quick Integration Steps:**
1. Set `VITE_API_BASE_URL` in your `.env` file
2. Implement required API endpoints on your backend
3. Use the `apiService` from `services/apiService.ts` in your components

## 📱 Building for Mobile

See the detailed guides in the `instructions/` folder:
- For Android: `instructions/RUN_ON_MOBILE.md`
- For production APK: `instructions/APK_BUILD_GUIDE.md`

## 🤝 Contributing

When making changes:
1. Keep the code organized and well-commented
2. Follow the existing code structure
3. Update documentation if needed
4. Test on both web and mobile platforms

## 📝 License

[Add your license information here]
