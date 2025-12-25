import React, { useEffect, useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '@stores/authStore';
import { useSettingsStore } from '@stores/settingsStore';
import type { RootStackParamList } from '@app-types/navigation.types';
import { FullScreenLoader } from '@shared/components/ui/Loading';

// Navigators
import AuthNavigator from './AuthNavigator';
import MainTabNavigator from './MainTabNavigator';

// Screens
import OnboardingScreen from '@modules/onboarding/screens/OnboardingScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  const { isAuthenticated, isInitialized, setInitialized } = useAuthStore();
  const { hasCompletedOnboarding } = useSettingsStore();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Initialize auth state from storage
    const initializeAuth = async () => {
      // Zustand persist will automatically restore state
      // Just mark as initialized after a brief delay
      setTimeout(() => {
        setInitialized(true);
        setIsReady(true);
      }, 100);
    };

    initializeAuth();
  }, [setInitialized]);

  if (!isReady || !isInitialized) {
    return <FullScreenLoader message="Loading..." />;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <>
          {!hasCompletedOnboarding && (
            <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          )}
          <Stack.Screen name="Auth" component={AuthNavigator} />
        </>
      ) : (
        <Stack.Screen name="Main" component={MainTabNavigator} />
      )}
    </Stack.Navigator>
  );
};

export default RootNavigator;
