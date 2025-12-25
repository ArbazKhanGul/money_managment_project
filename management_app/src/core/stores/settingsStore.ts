import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandMMKVStorage } from '@utils/storage';
import type { AppSettings } from '@app-types/common.types';
import { DEFAULT_CURRENCY } from '@config/constants';

interface SettingsState extends AppSettings {
  // Settings
  hasCompletedOnboarding: boolean;
  lastSyncTime: string | null;
  notificationsEnabled: boolean;

  // Actions
  setColorScheme: (scheme: AppSettings['colorScheme']) => void;
  setLanguage: (language: string) => void;
  setCurrency: (currency: string) => void;
  setHapticFeedback: (enabled: boolean) => void;
  setBiometricAuth: (enabled: boolean) => void;
  setOnboardingComplete: (complete: boolean) => void;
  setLastSyncTime: (time: string) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  reset: () => void;
}

const initialState: Omit<
  SettingsState,
  | 'setColorScheme'
  | 'setLanguage'
  | 'setCurrency'
  | 'setHapticFeedback'
  | 'setBiometricAuth'
  | 'setOnboardingComplete'
  | 'setLastSyncTime'
  | 'setNotificationsEnabled'
  | 'updateSettings'
  | 'reset'
> = {
  colorScheme: 'system',
  language: 'en',
  currency: DEFAULT_CURRENCY,
  hapticFeedback: true,
  biometricAuth: false,
  hasCompletedOnboarding: false,
  lastSyncTime: null,
  notificationsEnabled: true,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    set => ({
      ...initialState,

      setColorScheme: scheme => {
        set({ colorScheme: scheme });
      },

      setLanguage: language => {
        set({ language });
      },

      setCurrency: currency => {
        set({ currency });
      },

      setHapticFeedback: enabled => {
        set({ hapticFeedback: enabled });
      },

      setBiometricAuth: enabled => {
        set({ biometricAuth: enabled });
      },

      setOnboardingComplete: complete => {
        set({ hasCompletedOnboarding: complete });
      },

      setLastSyncTime: time => {
        set({ lastSyncTime: time });
      },

      setNotificationsEnabled: enabled => {
        set({ notificationsEnabled: enabled });
      },

      updateSettings: settings => {
        set(state => ({ ...state, ...settings }));
      },

      reset: () => {
        set(initialState);
      },
    }),
    {
      name: 'settings-storage',
      storage: createJSONStorage(() => zustandMMKVStorage),
    },
  ),
);

// Selectors
export const selectCurrency = (state: SettingsState) => state.currency;
export const selectLanguage = (state: SettingsState) => state.language;
export const selectHasCompletedOnboarding = (state: SettingsState) =>
  state.hasCompletedOnboarding;
