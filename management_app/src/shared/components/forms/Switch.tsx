import React from 'react';
import { View, Text, Switch as RNSwitch, SwitchProps } from 'react-native';

interface CustomSwitchProps
  extends Omit<SwitchProps, 'value' | 'onValueChange'> {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}

const Switch: React.FC<CustomSwitchProps> = ({
  label,
  description,
  value,
  onValueChange,
  disabled = false,
  ...props
}) => {
  return (
    <View className="flex-row items-center justify-between py-3">
      <View className="flex-1 mr-4">
        <Text className="text-gray-900 dark:text-white font-medium">
          {label}
        </Text>
        {description && (
          <Text className="text-gray-500 text-sm mt-0.5">{description}</Text>
        )}
      </View>
      <RNSwitch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: '#D1D5DB', true: '#C4B5FD' }}
        thumbColor={value ? '#7C3AED' : '#F3F4F6'}
        ios_backgroundColor="#D1D5DB"
        {...props}
      />
    </View>
  );
};

export default Switch;
