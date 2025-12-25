# Frontend Architecture - React Native

## 📱 Technology Stack

### Core Framework

- **React Native**: 0.72+ (Latest stable)
- **React**: 18.2+
- **TypeScript**: 5.0+ (Type safety)

### State Management

- **Redux Toolkit**: Global state management
- **RTK Query**: API calls and caching
- **React Query (TanStack Query)**: Server state management
- **Zustand**: Lightweight state for UI
- **Redux Persist**: State persistence
- **Context API**: Theme and Auth context

### Navigation

- **React Navigation 6**: Primary navigation library
  - Stack Navigator
  - Tab Navigator
  - Drawer Navigator
  - Modal Navigator

### UI Component Libraries

- **React Native Paper**: Material Design components
- **NativeBase**: Cross-platform components
- **React Native Elements**: UI toolkit
- **Custom Component Library**: Brand-specific components

### Charts & Visualizations

- **Victory Native**: Charts and graphs
- **react-native-chart-kit**: Simple charts
- **react-native-svg**: SVG support
- **react-native-svg-charts**: Advanced charts

### Forms & Validation

- **React Hook Form**: Form management
- **Yup**: Schema validation
- **Formik**: Alternative form library (if needed)

### Authentication

- **React Native Auth0**: OAuth authentication
- **react-native-biometrics**: Biometric auth
- **react-native-keychain**: Secure credential storage

### Database & Storage

- **AsyncStorage**: Simple key-value storage
- **WatermelonDB**: Offline-first reactive database
- **Realm**: Alternative mobile database
- **MMKV**: High-performance storage

### Networking

- **Axios**: HTTP client
- **react-native-netinfo**: Network status
- **axios-retry**: Automatic retry for failed requests

### Camera & Media

- **react-native-vision-camera**: Camera functionality
- **react-native-image-picker**: Image selection
- **react-native-document-picker**: Document selection
- **react-native-pdf**: PDF viewing

### OCR & AI

- **react-native-ml-kit**: Google ML Kit for OCR
- **react-native-text-recognition**: Text recognition
- **TensorFlow Lite React Native**: On-device ML

### Payments

- **react-native-stripe**: Stripe integration
- **react-native-paypal**: PayPal integration
- **react-native-razorpay**: Razorpay (India)
- **react-native-upi-payment**: UPI payments

### Push Notifications

- **React Native Firebase**: Firebase Cloud Messaging
- **@notifee/react-native**: Local notifications
- **react-native-push-notification**: Alternative

### Analytics

- **React Native Firebase Analytics**
- **@segment/analytics-react-native**: Segment
- **Mixpanel**: User analytics

### Utilities

- **date-fns**: Date manipulation
- **lodash**: Utility functions
- **react-native-localize**: Internationalization
- **i18next**: Multi-language support
- **react-native-reanimated**: Animations
- **react-native-gesture-handler**: Touch gestures
- **react-native-haptic-feedback**: Haptic feedback

### Testing

- **Jest**: Unit testing
- **React Native Testing Library**: Component testing
- **Detox**: E2E testing
- **Maestro**: Alternative E2E testing

### Development Tools

- **React Native Debugger**: Debugging
- **Reactotron**: Enhanced debugging
- **Flipper**: Mobile app debugger
- **ESLint**: Code linting
- **Prettier**: Code formatting

---

## 🏗️ Project Structure

```
/src
├── /api                      # API integration
│   ├── /endpoints           # API endpoint definitions
│   ├── /interceptors        # Request/response interceptors
│   ├── /services            # API service functions
│   └── config.ts            # API configuration
│
├── /assets                   # Static assets
│   ├── /fonts              # Custom fonts
│   ├── /icons              # Icon files
│   ├── /images             # Image files
│   └── /animations         # Lottie animations
│
├── /components              # Reusable components
│   ├── /common             # Common components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   ├── Avatar.tsx
│   │   ├── Badge.tsx
│   │   ├── Modal.tsx
│   │   └── LoadingSpinner.tsx
│   │
│   ├── /expenses           # Expense-related components
│   │   ├── ExpenseCard.tsx
│   │   ├── ExpenseForm.tsx
│   │   ├── ExpenseList.tsx
│   │   ├── SplitOptions.tsx
│   │   └── ReceiptScanner.tsx
│   │
│   ├── /groups             # Group components
│   │   ├── GroupCard.tsx
│   │   ├── GroupList.tsx
│   │   ├── MemberList.tsx
│   │   └── GroupSettings.tsx
│   │
│   ├── /budgets            # Budget components
│   │   ├── BudgetCard.tsx
│   │   ├── BudgetProgress.tsx
│   │   ├── CategoryBudget.tsx
│   │   └── BudgetChart.tsx
│   │
│   ├── /transactions       # Transaction components
│   │   ├── TransactionCard.tsx
│   │   ├── TransactionList.tsx
│   │   └── TransactionFilter.tsx
│   │
│   ├── /charts             # Chart components
│   │   ├── PieChart.tsx
│   │   ├── LineChart.tsx
│   │   ├── BarChart.tsx
│   │   └── SpendingTrend.tsx
│   │
│   └── /layout             # Layout components
│       ├── Header.tsx
│       ├── Footer.tsx
│       └── Container.tsx
│
├── /screens                 # Screen components
│   ├── /auth               # Authentication screens
│   │   ├── LoginScreen.tsx
│   │   ├── SignupScreen.tsx
│   │   ├── ForgotPasswordScreen.tsx
│   │   └── OnboardingScreen.tsx
│   │
│   ├── /dashboard          # Dashboard screens
│   │   ├── HomeScreen.tsx
│   │   ├── OverviewScreen.tsx
│   │   └── QuickActionsScreen.tsx
│   │
│   ├── /expenses           # Expense screens
│   │   ├── AddExpenseScreen.tsx
│   │   ├── ExpenseDetailScreen.tsx
│   │   ├── ExpenseHistoryScreen.tsx
│   │   └── SplitExpenseScreen.tsx
│   │
│   ├── /groups             # Group screens
│   │   ├── GroupListScreen.tsx
│   │   ├── GroupDetailScreen.tsx
│   │   ├── CreateGroupScreen.tsx
│   │   └── GroupSettingsScreen.tsx
│   │
│   ├── /budgets            # Budget screens
│   │   ├── BudgetOverviewScreen.tsx
│   │   ├── CreateBudgetScreen.tsx
│   │   ├── BudgetDetailScreen.tsx
│   │   └── BudgetAnalyticsScreen.tsx
│   │
│   ├── /transactions       # Transaction screens
│   │   ├── TransactionListScreen.tsx
│   │   ├── AddTransactionScreen.tsx
│   │   └── TransactionDetailScreen.tsx
│   │
│   ├── /accounts           # Account screens
│   │   ├── AccountListScreen.tsx
│   │   ├── AddAccountScreen.tsx
│   │   ├── AccountDetailScreen.tsx
│   │   └── LinkBankScreen.tsx
│   │
│   ├── /balances           # Balance screens
│   │   ├── BalanceOverviewScreen.tsx
│   │   ├── SettleUpScreen.tsx
│   │   └── PaymentHistoryScreen.tsx
│   │
│   ├── /analytics          # Analytics screens
│   │   ├── SpendingAnalyticsScreen.tsx
│   │   ├── IncomeAnalyticsScreen.tsx
│   │   ├── ReportsScreen.tsx
│   │   └── InsightsScreen.tsx
│   │
│   ├── /goals              # Goal screens
│   │   ├── GoalListScreen.tsx
│   │   ├── CreateGoalScreen.tsx
│   │   ├── GoalDetailScreen.tsx
│   │   └── GoalProgressScreen.tsx
│   │
│   ├── /bills              # Bill screens
│   │   ├── BillListScreen.tsx
│   │   ├── AddBillScreen.tsx
│   │   ├── BillDetailScreen.tsx
│   │   └── SubscriptionScreen.tsx
│   │
│   └── /settings           # Settings screens
│       ├── SettingsScreen.tsx
│       ├── ProfileScreen.tsx
│       ├── NotificationSettingsScreen.tsx
│       ├── SecurityScreen.tsx
│       └── PreferencesScreen.tsx
│
├── /navigation              # Navigation configuration
│   ├── AppNavigator.tsx    # Main navigator
│   ├── AuthNavigator.tsx   # Auth flow navigator
│   ├── MainNavigator.tsx   # Main app navigator
│   ├── TabNavigator.tsx    # Bottom tab navigator
│   └── types.ts            # Navigation types
│
├── /store                   # Redux store
│   ├── /slices             # Redux slices
│   │   ├── authSlice.ts
│   │   ├── expenseSlice.ts
│   │   ├── groupSlice.ts
│   │   ├── budgetSlice.ts
│   │   ├── transactionSlice.ts
│   │   ├── accountSlice.ts
│   │   └── uiSlice.ts
│   │
│   ├── /api                # RTK Query API
│   │   ├── expenseApi.ts
│   │   ├── groupApi.ts
│   │   ├── budgetApi.ts
│   │   └── userApi.ts
│   │
│   ├── store.ts            # Store configuration
│   └── hooks.ts            # Typed hooks
│
├── /hooks                   # Custom hooks
│   ├── useAuth.ts
│   ├── useExpenses.ts
│   ├── useGroups.ts
│   ├── useBudgets.ts
│   ├── useTransactions.ts
│   ├── useAccounts.ts
│   ├── useTheme.ts
│   ├── useNetwork.ts
│   └── useDebounce.ts
│
├── /utils                   # Utility functions
│   ├── currency.ts         # Currency formatting
│   ├── date.ts             # Date utilities
│   ├── validation.ts       # Validation helpers
│   ├── storage.ts          # Storage utilities
│   ├── permissions.ts      # Permission handling
│   ├── calculations.ts     # Financial calculations
│   └── helpers.ts          # General helpers
│
├── /constants               # Constants
│   ├── colors.ts           # Color palette
│   ├── themes.ts           # Theme configurations
│   ├── currencies.ts       # Currency list
│   ├── categories.ts       # Expense categories
│   ├── config.ts           # App configuration
│   └── routes.ts           # Route names
│
├── /types                   # TypeScript types
│   ├── models.ts           # Data models
│   ├── api.ts              # API types
│   ├── navigation.ts       # Navigation types
│   └── common.ts           # Common types
│
├── /database               # Local database
│   ├── /models            # Database models
│   ├── /queries           # Database queries
│   └── schema.ts          # Database schema
│
├── /services               # Services
│   ├── authService.ts     # Authentication service
│   ├── syncService.ts     # Sync service
│   ├── notificationService.ts
│   ├── analyticsService.ts
│   ├── ocrService.ts      # OCR processing
│   └── paymentService.ts  # Payment processing
│
├── /config                 # Configuration
│   ├── env.ts             # Environment variables
│   ├── firebase.ts        # Firebase config
│   └── app.ts             # App config
│
└── App.tsx                # Main app component
```

---

## 🎨 UI/UX Design Specifications

### Design System

#### Color Palette

```typescript
const colors = {
  primary: {
    main: "#6C63FF",
    light: "#8B84FF",
    dark: "#4A42CC",
    gradient: ["#6C63FF", "#8B84FF"],
  },
  secondary: {
    main: "#FF6584",
    light: "#FF8BA3",
    dark: "#CC5169",
  },
  success: {
    main: "#00D9A5",
    light: "#33E3B8",
    dark: "#00A67D",
  },
  warning: {
    main: "#FFB020",
    light: "#FFBF4D",
    dark: "#CC8D1A",
  },
  error: {
    main: "#FF5252",
    light: "#FF7575",
    dark: "#CC4141",
  },
  neutral: {
    white: "#FFFFFF",
    black: "#000000",
    gray50: "#F9FAFB",
    gray100: "#F3F4F6",
    gray200: "#E5E7EB",
    gray300: "#D1D5DB",
    gray400: "#9CA3AF",
    gray500: "#6B7280",
    gray600: "#4B5563",
    gray700: "#374151",
    gray800: "#1F2937",
    gray900: "#111827",
  },
  background: {
    light: "#FFFFFF",
    dark: "#121212",
    card: "#F9FAFB",
    cardDark: "#1E1E1E",
  },
  text: {
    primary: "#111827",
    secondary: "#6B7280",
    disabled: "#9CA3AF",
    inverse: "#FFFFFF",
    primaryDark: "#FFFFFF",
    secondaryDark: "#9CA3AF",
  },
};
```

#### Typography

```typescript
const typography = {
  fontFamily: {
    regular: "Inter-Regular",
    medium: "Inter-Medium",
    semiBold: "Inter-SemiBold",
    bold: "Inter-Bold",
  },
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    "2xl": 24,
    "3xl": 30,
    "4xl": 36,
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.8,
  },
};
```

#### Spacing

```typescript
const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  "2xl": 48,
  "3xl": 64,
};
```

#### Border Radius

```typescript
const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  "2xl": 24,
  full: 9999,
};
```

### Component Specifications

#### Button

```typescript
interface ButtonProps {
  variant: "primary" | "secondary" | "outline" | "text" | "danger";
  size: "sm" | "md" | "lg";
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
}
```

#### Input

```typescript
interface InputProps {
  label?: string;
  placeholder?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  type?: "text" | "email" | "password" | "number" | "tel";
  multiline?: boolean;
}
```

#### Card

```typescript
interface CardProps {
  elevation?: "none" | "sm" | "md" | "lg";
  padding?: "none" | "sm" | "md" | "lg";
  borderRadius?: "sm" | "md" | "lg";
  pressable?: boolean;
}
```

---

## 📊 Screen-wise Component Breakdown

### 1. Home/Dashboard Screen

**Components:**

- HeaderWithProfile
- BalanceSummaryCard
- QuickActionButtons (Add Expense, Split Bill, View Groups)
- RecentTransactionsList
- UpcomingBillsWidget
- BudgetProgressBar
- SpendingChart (Weekly/Monthly)
- GoalProgressCards

### 2. Add Expense Screen

**Components:**

- ExpenseAmountInput (Large, centered)
- CategorySelector (Grid/List)
- GroupSelector (if splitting)
- ParticipantSelector
- SplitMethodPicker (Equal, Unequal, Percentage, Shares)
- DatePicker
- NotesInput
- ReceiptUploader
- SaveButton

### 3. Group Detail Screen

**Components:**

- GroupHeader (Name, Avatar, Members)
- BalancesList (Who owes whom)
- ExpenseList (All group expenses)
- SettleUpButton
- AddExpenseButton
- GroupStatistics
- MembersList
- GroupSettingsButton

### 4. Budget Screen

**Components:**

- TotalBudgetOverview
- CategoryBudgetCards
- BudgetVsActualChart
- BudgetProgressIndicators
- AddBudgetButton
- BudgetRecommendations
- SpendingAlerts

### 5. Analytics Screen

**Components:**

- TimeRangeSelector (Week, Month, Year, Custom)
- SpendingByCategory (Pie Chart)
- SpendingTrend (Line Chart)
- TopMerchants (Bar Chart)
- IncomeVsExpense (Comparison)
- CategoryDeepDive
- ExportButton

---

## 🔧 Key Features Implementation

### 1. Expense Splitting Logic

```typescript
// Split calculation algorithms
const splitEqually = (amount: number, participants: number) => {
  return amount / participants;
};

const splitByPercentage = (
  amount: number,
  percentages: { userId: string; percentage: number }[]
) => {
  return percentages.map((p) => ({
    userId: p.userId,
    amount: (amount * p.percentage) / 100,
  }));
};

const splitByShares = (
  amount: number,
  shares: { userId: string; shares: number }[]
) => {
  const totalShares = shares.reduce((sum, s) => sum + s.shares, 0);
  return shares.map((s) => ({
    userId: s.userId,
    amount: (amount * s.shares) / totalShares,
  }));
};

const splitUnequally = (amounts: { userId: string; amount: number }[]) => {
  return amounts;
};
```

### 2. Debt Simplification Algorithm

```typescript
// Minimize transactions using greedy algorithm
const simplifyDebts = (balances: Map<string, number>) => {
  const creditors = [];
  const debtors = [];

  balances.forEach((balance, userId) => {
    if (balance > 0) creditors.push({ userId, amount: balance });
    if (balance < 0) debtors.push({ userId, amount: Math.abs(balance) });
  });

  const transactions = [];
  let i = 0,
    j = 0;

  while (i < creditors.length && j < debtors.length) {
    const minAmount = Math.min(creditors[i].amount, debtors[j].amount);
    transactions.push({
      from: debtors[j].userId,
      to: creditors[i].userId,
      amount: minAmount,
    });

    creditors[i].amount -= minAmount;
    debtors[j].amount -= minAmount;

    if (creditors[i].amount === 0) i++;
    if (debtors[j].amount === 0) j++;
  }

  return transactions;
};
```

### 3. OCR Receipt Scanning

```typescript
import TextRecognition from "@react-native-ml-kit/text-recognition";

const scanReceipt = async (imagePath: string) => {
  try {
    const result = await TextRecognition.recognize(imagePath);

    // Extract amount using regex
    const amountPattern = /\$?\d+\.\d{2}/g;
    const amounts = result.text.match(amountPattern);

    // Extract date
    const datePattern = /\d{1,2}\/\d{1,2}\/\d{2,4}/g;
    const dates = result.text.match(datePattern);

    // Extract merchant name (usually first line)
    const lines = result.text.split("\n");
    const merchantName = lines[0];

    return {
      amount: amounts
        ? parseFloat(amounts[amounts.length - 1].replace("$", ""))
        : null,
      date: dates ? dates[0] : null,
      merchant: merchantName,
      rawText: result.text,
    };
  } catch (error) {
    console.error("OCR Error:", error);
    return null;
  }
};
```

### 4. Background Sync

```typescript
import BackgroundFetch from "react-native-background-fetch";
import { syncWithServer } from "./services/syncService";

// Configure background sync
BackgroundFetch.configure(
  {
    minimumFetchInterval: 15, // minutes
    stopOnTerminate: false,
    startOnBoot: true,
  },
  async (taskId) => {
    console.log("[BackgroundFetch] Task started:", taskId);

    try {
      await syncWithServer();
    } catch (error) {
      console.error("[BackgroundFetch] Sync failed:", error);
    }

    BackgroundFetch.finish(taskId);
  },
  (taskId) => {
    console.log("[BackgroundFetch] Task timeout:", taskId);
    BackgroundFetch.finish(taskId);
  }
);

// Manual sync trigger
export const triggerSync = async () => {
  const netInfo = await NetInfo.fetch();

  if (!netInfo.isConnected) {
    showToast(
      "No internet connection - changes will sync automatically when online"
    );
    return;
  }

  try {
    await syncWithServer();
    showToast("All changes synced successfully");
  } catch (error) {
    showToast("Sync failed - will retry automatically");
  }
};
```

### 5. Complete Offline-First Architecture

```typescript
// Using WatermelonDB for offline data
import { Database } from "@nozbe/watermelondb";
import SQLiteAdapter from "@nozbe/watermelondb/adapters/sqlite";
import { synchronize } from "@nozbe/watermelondb/sync";
import NetInfo from "@react-native-community/netinfo";

// Database setup
const adapter = new SQLiteAdapter({
  schema: appSchema,
  migrations,
  jsi: true, // Use JSI for better performance
});

const database = new Database({
  adapter,
  modelClasses: [Expense, Group, Budget, Transaction, Account, Goal, Bill],
});

// Comprehensive sync function
const syncDatabase = async () => {
  const netInfo = await NetInfo.fetch();

  if (!netInfo.isConnected) {
    console.log("Offline - sync skipped");
    return { success: false, reason: "offline" };
  }

  try {
    await synchronize({
      database,
      pullChanges: async ({ lastPulledAt, schemaVersion, migration }) => {
        const response = await api.get("/sync/pull", {
          params: {
            lastPulledAt,
            schemaVersion,
            migration,
          },
        });

        return {
          changes: response.data.changes,
          timestamp: response.data.timestamp,
        };
      },
      pushChanges: async ({ changes, lastPulledAt }) => {
        const response = await api.post("/sync/push", {
          changes,
          lastPulledAt,
        });

        // Handle conflicts returned from server
        if (response.data.conflicts?.length > 0) {
          await handleConflicts(response.data.conflicts);
        }
      },
      migrationsEnabledAtVersion: 1,
      sendCreatedAsUpdated: true,
      log: __DEV__,
      conflictResolver: (conflict) => {
        // Conflict resolution: keep server version by default
        return conflict.remote;
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Sync error:", error);
    return { success: false, error };
  }
};

// Handle conflicts with user choice
const handleConflicts = async (conflicts: Conflict[]) => {
  for (const conflict of conflicts) {
    // Show conflict resolution UI to user
    const resolution = await showConflictDialog(conflict);

    // Apply chosen resolution
    await api.post("/sync/resolve-conflict", {
      conflictId: conflict.id,
      resolution,
    });
  }
};

// Auto-sync setup with network listener
export const setupAutoSync = () => {
  // Sync when app comes online
  NetInfo.addEventListener((state) => {
    if (state.isConnected) {
      syncDatabase();
    }
  });

  // Periodic sync every 15 minutes if online
  setInterval(async () => {
    const netInfo = await NetInfo.fetch();
    if (netInfo.isConnected) {
      await syncDatabase();
    }
  }, 15 * 60 * 1000);

  // Sync on app foreground
  AppState.addEventListener("change", async (nextAppState) => {
    if (nextAppState === "active") {
      const netInfo = await NetInfo.fetch();
      if (netInfo.isConnected) {
        await syncDatabase();
      }
    }
  });
};

// Queue operations for offline execution
export class OfflineQueue {
  private queue: Operation[] = [];

  async addOperation(operation: Operation) {
    this.queue.push(operation);
    await AsyncStorage.setItem("offline_queue", JSON.stringify(this.queue));

    // Try to execute if online
    const netInfo = await NetInfo.fetch();
    if (netInfo.isConnected) {
      await this.processQueue();
    }
  }

  async processQueue() {
    while (this.queue.length > 0) {
      const operation = this.queue[0];

      try {
        await this.executeOperation(operation);
        this.queue.shift();
      } catch (error) {
        console.error("Failed to execute queued operation:", error);
        break; // Stop processing on error
      }
    }

    await AsyncStorage.setItem("offline_queue", JSON.stringify(this.queue));
  }

  private async executeOperation(operation: Operation) {
    // Execute the queued operation
    switch (operation.type) {
      case "upload_receipt":
        await uploadReceipt(operation.data);
        break;
      case "send_notification":
        await sendNotification(operation.data);
        break;
    }
  }
}
```

---

## 🎯 Performance Optimization

### 1. Code Splitting

- Lazy load screens
- Split by route
- Dynamic imports

### 2. Image Optimization

- Use WebP format
- Lazy load images
- Cache images
- Use appropriate sizes

### 3. List Performance

- Use FlashList instead of FlatList
- Implement pagination
- Virtual scrolling
- Memoize list items

### 4. State Management

- Normalize state shape
- Use selectors with memoization
- Avoid unnecessary re-renders
- Use React.memo for components

### 5. Bundle Size

- Remove unused dependencies
- Enable Hermes engine
- Enable ProGuard (Android)
- Optimize images and assets

---

## 🔐 Security Implementation

### 1. Secure Storage

```typescript
import * as Keychain from "react-native-keychain";

// Store sensitive data
await Keychain.setGenericPassword("token", authToken);

// Retrieve
const credentials = await Keychain.getGenericPassword();
```

### 2. Biometric Authentication

```typescript
import ReactNativeBiometrics from "react-native-biometrics";

const authenticate = async () => {
  const { success } = await ReactNativeBiometrics.simplePrompt({
    promptMessage: "Confirm fingerprint",
  });
  return success;
};
```

### 3. Data Encryption

- Encrypt sensitive data at rest
- Use HTTPS for all API calls
- Implement certificate pinning
- Sanitize user inputs

---

## 🧪 Testing Strategy

### Unit Tests

- Test utility functions
- Test Redux reducers
- Test custom hooks
- Target: 80% coverage

### Component Tests

- Test component rendering
- Test user interactions
- Test props and callbacks
- Use React Native Testing Library

### Integration Tests

- Test navigation flows
- Test API integration
- Test state management

### E2E Tests

- Test critical user journeys
- Test expense creation flow
- Test group management
- Use Detox or Maestro

---

## 📦 Build & Deployment

### Development

```bash
# iOS
npm run ios

# Android
npm run android
```

### Production Build

```bash
# iOS
cd ios && pod install
npm run build:ios

# Android
npm run build:android
```

### CI/CD

- GitHub Actions / Bitrise
- Automated testing
- Automated builds
- App Store / Play Store deployment

---

## 📱 App Size Optimization

- Remove unused dependencies
- Use vector icons
- Optimize images
- Enable Hermes
- Split by architecture (ARM, x86)
- Use Android App Bundles

**Target:**

- iOS: < 50 MB
- Android: < 30 MB

---

## 🌍 Internationalization

```typescript
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: require("./locales/en.json") },
    es: { translation: require("./locales/es.json") },
    fr: { translation: require("./locales/fr.json") },
    // Add more languages
  },
  lng: "en",
  fallbackLng: "en",
});
```

---

## 🎨 Animation Guidelines

- Use React Native Reanimated for complex animations
- Keep animations under 300ms
- Use native driver when possible
- Implement loading skeletons
- Add micro-interactions for better UX

---

This comprehensive frontend architecture provides a solid foundation for building a world-class money management and expense splitting app with React Native!
