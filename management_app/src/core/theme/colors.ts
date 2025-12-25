// Premium Color Theme for Money Management App
// Modern, clean, and professional design

export const colors = {
  // Brand Colors - Emerald Green (Trust & Money)
  primary: {
    50: '#ECFDF5',
    100: '#D1FAE5',
    200: '#A7F3D0',
    300: '#6EE7B7',
    400: '#34D399',
    500: '#10B981', // Main brand color
    600: '#059669',
    700: '#047857',
    800: '#065F46',
    900: '#064E3B',
  },

  // Secondary - Deep Blue (Finance & Security)
  secondary: {
    50: '#EFF6FF',
    100: '#DBEAFE',
    200: '#BFDBFE',
    300: '#93C5FD',
    400: '#60A5FA',
    500: '#3B82F6',
    600: '#2563EB',
    700: '#1D4ED8',
    800: '#1E40AF',
    900: '#1E3A8A',
  },

  // Accent - Violet (Premium feel)
  accent: {
    50: '#F5F3FF',
    100: '#EDE9FE',
    200: '#DDD6FE',
    300: '#C4B5FD',
    400: '#A78BFA',
    500: '#8B5CF6',
    600: '#7C3AED',
    700: '#6D28D9',
    800: '#5B21B6',
    900: '#4C1D95',
  },

  // Success - Green
  success: {
    light: '#D1FAE5',
    main: '#10B981',
    dark: '#047857',
  },

  // Warning - Amber
  warning: {
    light: '#FEF3C7',
    main: '#F59E0B',
    dark: '#B45309',
  },

  // Error - Red
  error: {
    light: '#FEE2E2',
    main: '#EF4444',
    dark: '#B91C1C',
  },

  // Info - Cyan
  info: {
    light: '#CFFAFE',
    main: '#06B6D4',
    dark: '#0E7490',
  },

  // Neutral - Gray scale
  neutral: {
    0: '#FFFFFF',
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
    950: '#030712',
  },

  // Special - Transaction colors
  income: '#10B981',
  expense: '#EF4444',
  transfer: '#3B82F6',

  // Category colors
  categories: {
    food: '#EF4444',
    transport: '#F59E0B',
    shopping: '#EC4899',
    entertainment: '#8B5CF6',
    utilities: '#3B82F6',
    rent: '#10B981',
    health: '#06B6D4',
    education: '#6366F1',
    travel: '#14B8A6',
    groceries: '#84CC16',
    salary: '#10B981',
    freelance: '#3B82F6',
    investment: '#8B5CF6',
    gift: '#EC4899',
    other: '#6B7280',
  },

  // Account type colors
  accountTypes: {
    bank: '#3B82F6',
    cash: '#10B981',
    credit: '#EF4444',
    investment: '#8B5CF6',
    wallet: '#F59E0B',
    savings: '#14B8A6',
    loan: '#EC4899',
  },

  // Chart colors
  chart: [
    '#10B981',
    '#3B82F6',
    '#8B5CF6',
    '#EC4899',
    '#F59E0B',
    '#EF4444',
    '#06B6D4',
    '#84CC16',
    '#6366F1',
    '#14B8A6',
  ],

  // Gradients
  gradients: {
    primary: ['#10B981', '#059669'],
    secondary: ['#3B82F6', '#1D4ED8'],
    accent: ['#8B5CF6', '#6D28D9'],
    success: ['#34D399', '#10B981'],
    warning: ['#FBBF24', '#F59E0B'],
    error: ['#F87171', '#EF4444'],
    premium: ['#8B5CF6', '#3B82F6'],
    dark: ['#374151', '#111827'],
    sunset: ['#F59E0B', '#EF4444'],
    ocean: ['#06B6D4', '#3B82F6'],
  },
};

// Light Theme
export const lightTheme = {
  dark: false,
  colors: {
    primary: colors.primary[500],
    background: colors.neutral[50],
    card: colors.neutral[0],
    text: colors.neutral[900],
    border: colors.neutral[200],
    notification: colors.error.main,
  },
  custom: {
    // Backgrounds
    bgPrimary: colors.neutral[0],
    bgSecondary: colors.neutral[50],
    bgTertiary: colors.neutral[100],
    bgAccent: colors.primary[50],
    bgOverlay: 'rgba(0, 0, 0, 0.5)',

    // Text
    textPrimary: colors.neutral[900],
    textSecondary: colors.neutral[600],
    textTertiary: colors.neutral[400],
    textInverse: colors.neutral[0],
    textLink: colors.primary[600],
    textSuccess: colors.success.dark,
    textError: colors.error.dark,

    // Borders
    borderLight: colors.neutral[100],
    borderMedium: colors.neutral[200],
    borderDark: colors.neutral[300],

    // Shadows
    shadowColor: 'rgba(0, 0, 0, 0.08)',
    shadowColorMedium: 'rgba(0, 0, 0, 0.12)',
    shadowColorDark: 'rgba(0, 0, 0, 0.16)',

    // Input
    inputBg: colors.neutral[0],
    inputBorder: colors.neutral[200],
    inputFocusBorder: colors.primary[500],
    inputPlaceholder: colors.neutral[400],

    // Tabs
    tabInactive: colors.neutral[400],
    tabActive: colors.primary[500],

    // Misc
    divider: colors.neutral[200],
    skeleton: colors.neutral[200],
    ripple: 'rgba(0, 0, 0, 0.08)',
  },
};

// Dark Theme
export const darkTheme = {
  dark: true,
  colors: {
    primary: colors.primary[400],
    background: colors.neutral[950],
    card: colors.neutral[900],
    text: colors.neutral[50],
    border: colors.neutral[800],
    notification: colors.error.main,
  },
  custom: {
    // Backgrounds
    bgPrimary: colors.neutral[900],
    bgSecondary: colors.neutral[950],
    bgTertiary: colors.neutral[800],
    bgAccent: 'rgba(16, 185, 129, 0.15)',
    bgOverlay: 'rgba(0, 0, 0, 0.7)',

    // Text
    textPrimary: colors.neutral[50],
    textSecondary: colors.neutral[400],
    textTertiary: colors.neutral[500],
    textInverse: colors.neutral[900],
    textLink: colors.primary[400],
    textSuccess: colors.success.main,
    textError: colors.error.main,

    // Borders
    borderLight: colors.neutral[800],
    borderMedium: colors.neutral[700],
    borderDark: colors.neutral[600],

    // Shadows
    shadowColor: 'rgba(0, 0, 0, 0.3)',
    shadowColorMedium: 'rgba(0, 0, 0, 0.4)',
    shadowColorDark: 'rgba(0, 0, 0, 0.5)',

    // Input
    inputBg: colors.neutral[800],
    inputBorder: colors.neutral[700],
    inputFocusBorder: colors.primary[400],
    inputPlaceholder: colors.neutral[500],

    // Tabs
    tabInactive: colors.neutral[500],
    tabActive: colors.primary[400],

    // Misc
    divider: colors.neutral[800],
    skeleton: colors.neutral[800],
    ripple: 'rgba(255, 255, 255, 0.1)',
  },
};

export type ThemeType = typeof lightTheme;

// Spacing system (4px base)
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
  '6xl': 64,
};

// Typography
export const typography = {
  fontFamily: {
    regular: 'System',
    medium: 'System',
    semibold: 'System',
    bold: 'System',
  },
  fontSize: {
    xs: 10,
    sm: 12,
    base: 14,
    md: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
  },
  lineHeight: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },
};

// Border radius
export const borderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999,
};

// Shadows
export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
};
