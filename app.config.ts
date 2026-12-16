import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'Nail Studio Pro',
  slug: 'nail-studio-pro',
  scheme: 'nailstudio',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  splash: { image: './assets/splash.png', resizeMode: 'contain', backgroundColor: '#FDF8F6' },
  android: {
    package: 'com.nailstudio.pro',
    adaptiveIcon: { foregroundImage: './assets/icon.png', backgroundColor: '#FDF8F6' },
  },
  plugins: ['expo-router', 'expo-font', ['expo-notifications', { color: '#C9A9A6' }]],
  experiments: { typedRoutes: true },
  extra: {
    supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
    supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
    eas: { projectId: process.env.EAS_PROJECT_ID },
  },
};
export default config;
