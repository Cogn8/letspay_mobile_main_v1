# Building APK for Android

## Prerequisites

1. **Node.js** (already installed)
2. **Java JDK 11 or later** - Download from [Oracle](https://www.oracle.com/java/technologies/downloads/) or [OpenJDK](https://adoptium.net/)
3. **Android Studio** - Download from [developer.android.com](https://developer.android.com/studio)
4. **Android SDK** - Installed via Android Studio

## Step 1: Install Capacitor

Capacitor is a cross-platform app runtime that wraps your web app in a native container.

```bash
npm install @capacitor/core @capacitor/cli
npm install @capacitor/android
```

## Step 2: Initialize Capacitor

```bash
npx cap init
```

When prompted:
- **App name**: Let's Pay
- **App ID**: com.letspay.app (or your preferred bundle ID)
- **Web dir**: dist (this is where Vite builds your app)

## Step 3: Build Your Web App

First, build the production version:

```bash
npm run build
```

This creates a `dist/` folder with optimized production files.

## Step 4: Add Android Platform

```bash
npx cap add android
```

This creates an `android/` folder with the native Android project.

## Step 5: Sync Web Assets to Android

After each build, sync your web assets:

```bash
npm run build
npx cap sync android
```

## Step 6: Open in Android Studio

```bash
npx cap open android
```

This opens the project in Android Studio.

## Step 7: Build APK in Android Studio

1. In Android Studio, go to **Build** → **Build Bundle(s) / APK(s)** → **Build APK(s)**
2. Wait for the build to complete
3. The APK will be located at: `android/app/build/outputs/apk/debug/app-debug.apk`

## Step 8: Install on Device

### Option A: Direct Install
- Transfer the APK to your Android device
- Enable "Install from Unknown Sources" in device settings
- Tap the APK file to install

### Option B: USB Debugging
1. Enable Developer Options on your Android device
2. Enable USB Debugging
3. Connect device via USB
4. In Android Studio, click the "Run" button (green play icon)

## Step 9: Generate Signed APK (For Production)

For production releases:

1. In Android Studio: **Build** → **Generate Signed Bundle / APK**
2. Select **APK**
3. Create or select a keystore
4. Follow the wizard to generate a signed APK

## Quick Commands Reference

```bash
# Build web app
npm run build

# Sync to Android
npx cap sync android

# Open in Android Studio
npx cap open android

# Run on connected device
npx cap run android
```

## Troubleshooting

### "Java not found"
- Install JDK 11+ and set JAVA_HOME environment variable

### "Android SDK not found"
- Install Android Studio and SDK
- Set ANDROID_HOME environment variable

### "Gradle build failed"
- Check Android Studio's SDK Manager for required SDK versions
- Ensure internet connection for Gradle downloads

