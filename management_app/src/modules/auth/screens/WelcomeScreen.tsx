import React from 'react';
import { View, Text, Image, SafeAreaView, StatusBar } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { AuthStackScreenProps } from '@app-types/navigation.types';
import Button from '@shared/components/ui/Button';

type NavigationProp = AuthStackScreenProps<'Welcome'>['navigation'];

const WelcomeScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
      <StatusBar barStyle="dark-content" />

      <View className="flex-1 px-6 pt-12">
        {/* Logo and Branding */}
        <View className="items-center mb-12">
          <View className="w-20 h-20 bg-primary-600 rounded-2xl items-center justify-center mb-6">
            <Text className="text-4xl font-bold text-white">₹</Text>
          </View>
          <Text className="text-3xl font-bold text-gray-900 dark:text-white">
            MoneyManager
          </Text>
          <Text className="text-gray-500 text-center mt-2">
            Split expenses & manage your money
          </Text>
        </View>

        {/* Features */}
        <View className="flex-1 justify-center">
          <FeatureItem
            emoji="💰"
            title="Split Expenses"
            description="Share bills with friends and family easily"
          />
          <FeatureItem
            emoji="📊"
            title="Track Spending"
            description="Monitor your expenses across categories"
          />
          <FeatureItem
            emoji="🎯"
            title="Set Goals"
            description="Save for what matters most to you"
          />
          <FeatureItem
            emoji="📈"
            title="Budget Smart"
            description="Create budgets and stay on track"
          />
        </View>

        {/* Buttons */}
        <View className="pb-8">
          <Button
            title="Get Started"
            onPress={() => navigation.navigate('Register')}
            fullWidth
            size="lg"
            className="mb-4"
          />
          <Button
            title="I already have an account"
            variant="outline"
            onPress={() => navigation.navigate('Login')}
            fullWidth
            size="lg"
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

// Feature Item Component
interface FeatureItemProps {
  emoji: string;
  title: string;
  description: string;
}

const FeatureItem: React.FC<FeatureItemProps> = ({
  emoji,
  title,
  description,
}) => (
  <View className="flex-row items-center mb-6">
    <View className="w-12 h-12 bg-primary-50 dark:bg-primary-900/20 rounded-xl items-center justify-center mr-4">
      <Text className="text-2xl">{emoji}</Text>
    </View>
    <View className="flex-1">
      <Text className="text-lg font-semibold text-gray-900 dark:text-white">
        {title}
      </Text>
      <Text className="text-gray-500 text-sm">{description}</Text>
    </View>
  </View>
);

export default WelcomeScreen;
