import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.pirateflappy.ship',
  appName: 'Flappy Ship',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
