// Theme provider and hooks
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
} from 'react';
import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme, type ThemeType } from './colors';
import { useSettingsStore } from '@core/stores/settingsStore';

interface ThemeContextType {
  theme: ThemeType;
  isDark: boolean;
  toggleTheme: () => void;
  setThemeMode: (mode: 'light' | 'dark' | 'system') => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const systemColorScheme = useColorScheme();
  const { themeMode, setThemeMode: setStoreThemeMode } = useSettingsStore();

  const isDark = useMemo(() => {
    if (themeMode === 'system') {
      return systemColorScheme === 'dark';
    }
    return themeMode === 'dark';
  }, [themeMode, systemColorScheme]);

  const theme = isDark ? darkTheme : lightTheme;

  const toggleTheme = () => {
    setStoreThemeMode(isDark ? 'light' : 'dark');
  };

  const setThemeMode = (mode: 'light' | 'dark' | 'system') => {
    setStoreThemeMode(mode);
  };

  const value = useMemo(
    () => ({ theme, isDark, toggleTheme, setThemeMode }),
    [theme, isDark],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// Hook for themed styles
export const useThemedStyles = <T extends Record<string, any>>(
  stylesFn: (theme: ThemeType, isDark: boolean) => T,
): T => {
  const { theme, isDark } = useTheme();
  return useMemo(() => stylesFn(theme, isDark), [theme, isDark, stylesFn]);
};
