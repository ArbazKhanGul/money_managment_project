import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { ArrowLeft, X } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

interface HeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  showClose?: boolean;
  onBack?: () => void;
  onClose?: () => void;
  rightAction?: React.ReactNode;
  transparent?: boolean;
  light?: boolean;
}

const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  showBack = false,
  showClose = false,
  onBack,
  onClose,
  rightAction,
  transparent = false,
  light = false,
}) => {
  const navigation = useNavigation();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigation.goBack();
    }
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      navigation.goBack();
    }
  };

  const textColor = light ? 'text-white' : 'text-gray-900 dark:text-white';
  const iconColor = light ? '#FFFFFF' : '#1F2937';

  return (
    <View
      className={`flex-row items-center px-4 py-3 ${
        transparent ? '' : 'bg-white dark:bg-gray-800 border-b border-gray-100'
      }`}
    >
      {/* Left Action */}
      <View className="w-12">
        {showBack && (
          <TouchableOpacity
            onPress={handleBack}
            className="w-10 h-10 items-center justify-center -ml-2"
          >
            <ArrowLeft size={24} color={iconColor} />
          </TouchableOpacity>
        )}
        {showClose && !showBack && (
          <TouchableOpacity
            onPress={handleClose}
            className="w-10 h-10 items-center justify-center -ml-2"
          >
            <X size={24} color={iconColor} />
          </TouchableOpacity>
        )}
      </View>

      {/* Title */}
      <View className="flex-1 items-center">
        <Text className={`text-lg font-semibold ${textColor}`}>{title}</Text>
        {subtitle && (
          <Text
            className={`text-sm ${light ? 'text-white/70' : 'text-gray-500'}`}
          >
            {subtitle}
          </Text>
        )}
      </View>

      {/* Right Action */}
      <View className="w-12 items-end">{rightAction}</View>
    </View>
  );
};

export default Header;
