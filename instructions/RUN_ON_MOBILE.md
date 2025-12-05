# Running the App on iOS and Android

This guide explains how to run your Let's Pay app on physical devices and emulators/simulators.

---

## 📱 Prerequisites

### For Android:
1. **Java JDK 11+** - [Download](https://adoptium.net/)
2. **Android Studio** - [Download](https://developer.android.com/studio)
3. **Android SDK** - Installed via Android Studio
4. **Android device** or **Android Emulator**

### For iOS (macOS only):
1. **macOS** (required - iOS development only works on Mac)
2. **Xcode** - [Download from App Store](https://apps.apple.com/us/app/xcode/id497799835)
3. **Xcode Command Line Tools**: `xcode-select --install`
4. **CocoaPods**: `sudo gem install cocoapods`
5. **iOS device** or **iOS Simulator**

---

## 🚀 Quick Start

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Initialize Capacitor (First time only)
```bash
npx cap init
```
- App name: `Let's Pay`
- App ID: `com.letspay.app`
- Web dir: `dist`

### Step 3: Add Platforms
```bash
# For Android
npx cap add android

# For iOS (macOS only)
npx cap add ios
```

### Step 4: Build Web App
```bash
npm run build
```

### Step 5: Sync to Native Platforms
```bash
# Sync to Android
npx cap sync android

# Sync to iOS (macOS only)
npx cap sync ios
```

---

## 🤖 Running on Android

### Option A: Physical Android Device

1. **Enable Developer Mode on your Android device:**
   - Go to Settings → About Phone
   - Tap "Build Number" 7 times
   - Go back to Settings → Developer Options
   - Enable "USB Debugging"

2. **Connect device via USB:**
   ```bash
   # Check if device is detected
   adb devices
   ```

3. **Open in Android Studio:**
   ```bash
   npm run cap:android
   ```

4. **Run on device:**
   - In Android Studio, select your device from the device dropdown
   - Click the green "Run" button (▶️)
   - Or use: `npx cap run android`

### Option B: Android Emulator

1. **Create an Android Virtual Device (AVD):**
   - Open Android Studio
   - Go to Tools → Device Manager
   - Click "Create Device"
   - Select a device (e.g., Pixel 5)
   - Download and select a system image (e.g., Android 13)
   - Finish setup

2. **Start the emulator:**
   - In Android Studio Device Manager, click ▶️ next to your AVD
   - Or: `emulator -avd <AVD_NAME>`

3. **Run the app:**
   ```bash
   npm run cap:run:android
   ```

### Option C: Direct APK Install

1. **Build APK:**
   ```bash
   npm run build
   npx cap sync android
   npm run cap:android
   ```

2. **In Android Studio:**
   - Build → Build Bundle(s) / APK(s) → Build APK(s)
   - APK location: `android/app/build/outputs/apk/debug/app-debug.apk`

3. **Install on device:**
   - Transfer APK to device
   - Enable "Install from Unknown Sources"
   - Tap APK to install

---

## 🍎 Running on iOS (macOS only)

### Option A: Physical iOS Device

1. **Connect iPhone/iPad via USB**

2. **Open in Xcode:**
   ```bash
   npm run cap:ios
   ```

3. **Configure signing:**
   - In Xcode, select your project in the navigator
   - Go to "Signing & Capabilities"
   - Select your Apple Developer Team (or use Personal Team for free)
   - Xcode will automatically manage provisioning

4. **Select your device:**
   - In Xcode toolbar, select your connected device from the device dropdown

5. **Run:**
   - Click the "Run" button (▶️) in Xcode
   - Or use: `npx cap run ios`

### Option B: iOS Simulator

1. **Open in Xcode:**
   ```bash
   npm run cap:ios
   ```

2. **Select a simulator:**
   - In Xcode toolbar, click the device dropdown
   - Choose an iPhone simulator (e.g., iPhone 14 Pro)

3. **Run:**
   - Click the "Run" button (▶️)
   - Or use: `npx cap run ios --target="iPhone 14 Pro"`

### Option C: List Available Simulators
```bash
xcrun simctl list devices
```

---

## 🔄 Development Workflow

### Live Reload (Recommended for Development)

For faster development, you can use Capacitor's live reload:

1. **Start Vite dev server:**
   ```bash
   npm run dev
   ```

2. **Update capacitor.config.ts:**
   ```typescript
   server: {
     url: 'http://YOUR_LOCAL_IP:3000', // Your computer's local IP
     cleartext: true
   }
   ```

3. **Find your local IP:**
   - Windows: `ipconfig` (look for IPv4 Address)
   - macOS/Linux: `ifconfig` or `ip addr`

4. **Sync and run:**
   ```bash
   npx cap sync
   npx cap run android  # or ios
   ```

Now changes in your code will hot-reload on the device!

---

## 📝 Useful Commands

### Build and Sync
```bash
# Build web app
npm run build

# Sync to Android
npx cap sync android

# Sync to iOS
npx cap sync ios

# Sync to all platforms
npx cap sync
```

### Open Native Projects
```bash
# Open Android Studio
npm run cap:android
# or
npx cap open android

# Open Xcode
npm run cap:ios
# or
npx cap open ios
```

### Run on Devices
```bash
# Run on Android
npx cap run android

# Run on iOS
npx cap run ios

# Run on specific device
npx cap run ios --target="iPhone 14 Pro"
```

### Check Connected Devices
```bash
# Android devices
adb devices

# iOS devices
xcrun xctrace list devices
```

---

## 🐛 Troubleshooting

### Android Issues

**"SDK location not found"**
- Set `ANDROID_HOME` environment variable
- Windows: `C:\Users\YourName\AppData\Local\Android\Sdk`
- macOS/Linux: `~/Library/Android/sdk`

**"Gradle build failed"**
- Check internet connection (Gradle downloads dependencies)
- In Android Studio: File → Invalidate Caches → Restart

**Device not detected**
- Enable USB Debugging on device
- Install USB drivers for your device
- Try different USB cable/port

### iOS Issues

**"No signing certificate found"**
- In Xcode: Preferences → Accounts → Add your Apple ID
- Select your team in Signing & Capabilities

**"Build failed"**
- Run: `cd ios/App && pod install`
- Clean build: Product → Clean Build Folder (Shift+Cmd+K)

**Simulator won't start**
- Restart Xcode
- Check available space on Mac
- Reset simulator: Device → Erase All Content and Settings

---

## 🎯 Next Steps

1. **Test on real devices** - Always test on physical devices for best results
2. **Configure app icons** - Add icons to `android/app/src/main/res/` and `ios/App/App/Assets.xcassets/`
3. **Set up app permissions** - Configure camera, location, etc. in native configs
4. **Build for production** - Generate signed APK/IPA for app stores

---

## 📚 Additional Resources

- [Capacitor Documentation](https://capacitorjs.com/docs)
- [Android Developer Guide](https://developer.android.com/studio/run)
- [iOS Developer Guide](https://developer.apple.com/documentation/xcode)

