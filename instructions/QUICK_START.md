# Quick Start Guide

## 📁 Where to Save Resources

### For Logos and Images:

1. **Static files (referenced by URL):**
   - Save to: `public/logo.png` or `public/images/logo.png`
   - Use in code: `<img src="/logo.png" />`

2. **Imported assets:**
   - Save to: `src/assets/images/logo.png`
   - Use in code: `import logo from '@/src/assets/images/logo.png'`

### Recommended:
- **Logos**: `public/logo.png` or `public/logo.svg`
- **Icons**: `public/icons/` or `src/assets/images/icons/`
- **Background images**: `public/images/` or `src/assets/images/`

---

## 📱 Running on iOS and Android

**📖 For detailed instructions, see [RUN_ON_MOBILE.md](./RUN_ON_MOBILE.md)**

### Prerequisites:

**Android:**
- Java JDK 11+ ([Download](https://adoptium.net/))
- Android Studio ([Download](https://developer.android.com/studio))

**iOS (macOS only):**
- macOS (required)
- Xcode ([App Store](https://apps.apple.com/us/app/xcode/id497799835))
- CocoaPods: `sudo gem install cocoapods`

### Quick Setup:

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Initialize Capacitor (first time only):**
   ```bash
   npx cap init
   ```
   - App name: `Let's Pay`
   - App ID: `com.letspay.app`
   - Web dir: `dist`

3. **Add platforms:**
   ```bash
   npx cap add android    # For Android
   npx cap add ios        # For iOS (macOS only)
   ```

4. **Build and sync:**
   ```bash
   npm run build
   npx cap sync
   ```

---

## 🚀 Quick Commands

```bash
# Build web app
npm run build

# Sync to all platforms
npm run cap:sync

# Open native projects
npm run cap:android    # Opens Android Studio
npm run cap:ios        # Opens Xcode (macOS only)

# Build and run on devices
npm run cap:run:android    # Android
npm run cap:run:ios        # iOS (macOS only)
```

### Running on Devices:

**Android:**
1. Connect device via USB (enable USB Debugging)
2. Run: `npm run cap:android`
3. In Android Studio, click the **Run** button (▶️)

**iOS:**
1. Connect iPhone/iPad via USB
2. Run: `npm run cap:ios`
3. In Xcode, select your device and click **Run** (▶️)

---

## 📝 Notes

- After code changes: `npm run build && npx cap sync`
- Android APK: `android/app/build/outputs/apk/debug/app-debug.apk`
- For production: Generate signed builds in Android Studio/Xcode

