/**
 * MoneyManager App
 * A comprehensive money management and expense splitting app
 */

import React, { useEffect, useState } from 'react';
import { StatusBar, useColorScheme, LogBox } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NavigationContainer } from '@react-navigation/native';
import { cssInterop } from 'nativewind';
import './global.css';

import RootNavigator from './src/core/navigation/RootNavigator';
import { useUIStore } from './src/core/stores/uiStore';
import { useSettingsStore } from './src/core/stores/settingsStore';
import { FullScreenLoader, SplashScreen } from './src/shared/components/ui';
import { ThemeProvider } from './src/core/theme/ThemeProvider';
import { initDatabase } from './src/core/database';

// Enable className on GestureHandlerRootView
cssInterop(GestureHandlerRootView, { className: 'style' });

// Ignore specific warnings
LogBox.ignoreLogs([
  'Non-serializable values were found in the navigation state',
]);

// Create Query Client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 30, // 30 minutes
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
    },
  },
});

function App() {
  const systemColorScheme = useColorScheme();
  const { theme } = useSettingsStore();
  const isLoading = useUIStore(state => state.isLoading);
  const [isReady, setIsReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [dbInitialized, setDbInitialized] = useState(false);

  // Determine actual theme
  const actualTheme = theme === 'system' ? systemColorScheme : theme;
  const isDark = actualTheme === 'dark';

  useEffect(() => {
    // App initialization logic
    const initializeApp = async () => {
      try {
        // Initialize SQLite database
        await initDatabase();
        setDbInitialized(true);

        // Add any other app initialization logic here
        await new Promise(resolve => setTimeout(resolve, 300));
        setIsReady(true);
      } catch (error) {
        console.error('App initialization error:', error);
        setIsReady(true);
      }
    };

    initializeApp();
  }, []);

  // Show splash screen
  if (showSplash) {
    return (
      <SafeAreaProvider>
        <SplashScreen onAnimationComplete={() => setShowSplash(false)} />
      </SafeAreaProvider>
    );
  }

  if (!isReady) {
    return (
      <SafeAreaProvider>
        <FullScreenLoader message="Loading MoneyManager..." />
      </SafeAreaProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <ThemeProvider>
          <GestureHandlerRootView className="flex-1">
            <NavigationContainer>
              <StatusBar
                barStyle={isDark ? 'light-content' : 'dark-content'}
                backgroundColor={isDark ? '#111827' : '#FFFFFF'}
              />
              <RootNavigator />
            </NavigationContainer>
            {isLoading && <FullScreenLoader />}
          </GestureHandlerRootView>
        </ThemeProvider>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}

export default App;
