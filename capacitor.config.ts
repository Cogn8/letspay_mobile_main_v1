import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.letspay.app',
  appName: "Let's Pay",
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    // Uncomment below to load app from remote URL (web portal)
    // This is useful if you want to host the app on your web portal
    // url: 'https://app.letspay.gh',
    // cleartext: false, // Set to false for HTTPS, true for HTTP (dev only)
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

