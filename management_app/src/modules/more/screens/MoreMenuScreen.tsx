import React from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  User,
  Wallet,
  TrendingUp,
  Target,
  Receipt,
  CreditCard,
  Bell,
  Settings,
  HelpCircle,
  Shield,
  LogOut,
  ChevronRight,
  Moon,
  Sun,
} from 'lucide-react-native';
import type { MoreStackScreenProps } from '@app-types/navigation.types';
import { useAuthStore } from '@stores/authStore';
import { useSettingsStore } from '@stores/settingsStore';
import { useLogout } from '@hooks/useAuth';
import Avatar from '@shared/components/ui/Avatar';
import Card from '@shared/components/ui/Card';

type NavigationProp = MoreStackScreenProps<'MoreMenu'>['navigation'];

interface MenuItemProps {
  icon: React.ReactNode;
  label: string;
  sublabel?: string;
  onPress: () => void;
  showBadge?: boolean;
  badgeCount?: number;
  rightElement?: React.ReactNode;
}

const MenuItem: React.FC<MenuItemProps> = ({
  icon,
  label,
  sublabel,
  onPress,
  showBadge,
  badgeCount,
  rightElement,
}) => (
  <TouchableOpacity
    onPress={onPress}
    className="flex-row items-center py-4 px-4 border-b border-gray-50"
    activeOpacity={0.7}
  >
    <View className="w-10 h-10 bg-primary-50 dark:bg-primary-900/20 rounded-xl items-center justify-center mr-4">
      {icon}
    </View>
    <View className="flex-1">
      <Text className="text-gray-900 dark:text-white font-medium">{label}</Text>
      {sublabel && <Text className="text-gray-500 text-sm">{sublabel}</Text>}
    </View>
    {showBadge && badgeCount && badgeCount > 0 && (
      <View className="bg-red-500 rounded-full px-2 py-0.5 mr-2">
        <Text className="text-white text-xs font-medium">{badgeCount}</Text>
      </View>
    )}
    {rightElement || <ChevronRight size={20} color="#9CA3AF" />}
  </TouchableOpacity>
);

const MoreMenuScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const user = useAuthStore(state => state.user);
  const logoutMutation = useLogout();
  const { theme, toggleTheme } = useSettingsStore();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => logoutMutation.mutate(),
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-900">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View className="bg-white dark:bg-gray-800 px-6 py-6 mb-4">
          <TouchableOpacity
            className="flex-row items-center"
            onPress={() => navigation.navigate('Profile')}
          >
            <Avatar
              name={user?.name || 'User'}
              imageUrl={user?.avatar}
              size="lg"
            />
            <View className="flex-1 ml-4">
              <Text className="text-gray-900 dark:text-white text-xl font-bold">
                {user?.name || 'User'}
              </Text>
              <Text className="text-gray-500">{user?.email || ''}</Text>
            </View>
            <ChevronRight size={24} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Financial Tools */}
        <Card className="mx-4 mb-4 p-0 overflow-hidden">
          <Text className="text-gray-500 text-sm font-medium px-4 pt-4 pb-2">
            FINANCIAL TOOLS
          </Text>
          <MenuItem
            icon={<Wallet size={20} color="#7C3AED" />}
            label="Accounts"
            sublabel="Manage your accounts"
            onPress={() => navigation.navigate('Accounts')}
          />
          <MenuItem
            icon={<TrendingUp size={20} color="#7C3AED" />}
            label="Budgets"
            sublabel="Track your spending limits"
            onPress={() => navigation.navigate('Budgets')}
          />
          <MenuItem
            icon={<Target size={20} color="#7C3AED" />}
            label="Goals"
            sublabel="Savings goals"
            onPress={() => navigation.navigate('Goals')}
          />
          <MenuItem
            icon={<Receipt size={20} color="#7C3AED" />}
            label="Bills & Subscriptions"
            sublabel="Recurring payments"
            onPress={() => navigation.navigate('Bills')}
          />
          <MenuItem
            icon={<CreditCard size={20} color="#7C3AED" />}
            label="Categories"
            sublabel="Manage expense categories"
            onPress={() => navigation.navigate('Categories')}
          />
        </Card>

        {/* Preferences */}
        <Card className="mx-4 mb-4 p-0 overflow-hidden">
          <Text className="text-gray-500 text-sm font-medium px-4 pt-4 pb-2">
            PREFERENCES
          </Text>
          <MenuItem
            icon={<Bell size={20} color="#7C3AED" />}
            label="Notifications"
            onPress={() => navigation.navigate('NotificationSettings')}
          />
          <MenuItem
            icon={
              theme === 'dark' ? (
                <Moon size={20} color="#7C3AED" />
              ) : (
                <Sun size={20} color="#7C3AED" />
              )
            }
            label="Appearance"
            sublabel={
              theme === 'dark'
                ? 'Dark mode'
                : theme === 'light'
                ? 'Light mode'
                : 'System'
            }
            onPress={toggleTheme}
            rightElement={
              <View className="flex-row items-center">
                <Text className="text-gray-500 text-sm mr-2 capitalize">
                  {theme}
                </Text>
                <ChevronRight size={20} color="#9CA3AF" />
              </View>
            }
          />
          <MenuItem
            icon={<Settings size={20} color="#7C3AED" />}
            label="Settings"
            onPress={() => navigation.navigate('Settings')}
          />
        </Card>

        {/* Support */}
        <Card className="mx-4 mb-4 p-0 overflow-hidden">
          <Text className="text-gray-500 text-sm font-medium px-4 pt-4 pb-2">
            SUPPORT
          </Text>
          <MenuItem
            icon={<HelpCircle size={20} color="#7C3AED" />}
            label="Help & Support"
            onPress={() => navigation.navigate('Help')}
          />
          <MenuItem
            icon={<Shield size={20} color="#7C3AED" />}
            label="Privacy Policy"
            onPress={() => navigation.navigate('Privacy')}
          />
        </Card>

        {/* Logout */}
        <TouchableOpacity
          className="mx-4 mb-8 bg-red-50 dark:bg-red-900/20 rounded-2xl p-4 flex-row items-center justify-center"
          onPress={handleLogout}
        >
          <LogOut size={20} color="#EF4444" />
          <Text className="text-red-600 font-semibold ml-2">Logout</Text>
        </TouchableOpacity>

        {/* App Version */}
        <View className="items-center pb-8">
          <Text className="text-gray-400 text-sm">MoneyManager v1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default MoreMenuScreen;
