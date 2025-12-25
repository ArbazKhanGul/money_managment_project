import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { Check, ChevronDown, X } from 'lucide-react-native';

interface SelectOption {
  value: string;
  label: string;
  icon?: string;
}

interface SelectProps {
  label?: string;
  placeholder?: string;
  options: SelectOption[];
  value?: string;
  onValueChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

const Select: React.FC<SelectProps> = ({
  label,
  placeholder = 'Select an option',
  options,
  value,
  onValueChange,
  error,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const selectedOption = options.find(opt => opt.value === value);

  return (
    <View className="mb-4">
      {label && (
        <Text className="text-gray-700 dark:text-gray-300 font-medium mb-2">
          {label}
        </Text>
      )}

      <TouchableOpacity
        onPress={() => !disabled && setIsOpen(true)}
        className={`flex-row items-center justify-between bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-3.5 border ${
          error ? 'border-red-500' : 'border-gray-200 dark:border-gray-700'
        } ${disabled ? 'opacity-50' : ''}`}
      >
        <View className="flex-row items-center flex-1">
          {selectedOption?.icon && (
            <Text className="mr-2">{selectedOption.icon}</Text>
          )}
          <Text
            className={
              selectedOption ? 'text-gray-900 dark:text-white' : 'text-gray-400'
            }
          >
            {selectedOption ? selectedOption.label : placeholder}
          </Text>
        </View>
        <ChevronDown size={20} color="#9CA3AF" />
      </TouchableOpacity>

      {error && <Text className="text-red-500 text-sm mt-1">{error}</Text>}

      {/* Modal */}
      <Modal
        visible={isOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setIsOpen(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white dark:bg-gray-800 rounded-t-3xl max-h-[70%]">
            {/* Header */}
            <View className="flex-row items-center justify-between px-6 py-4 border-b border-gray-100">
              <Text className="text-lg font-semibold text-gray-900 dark:text-white">
                {label || 'Select'}
              </Text>
              <TouchableOpacity onPress={() => setIsOpen(false)}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {/* Options */}
            <ScrollView className="px-2 py-2">
              {options.map(option => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => {
                    onValueChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`flex-row items-center px-4 py-4 rounded-xl ${
                    value === option.value
                      ? 'bg-primary-50 dark:bg-primary-900/20'
                      : ''
                  }`}
                >
                  {option.icon && (
                    <Text className="mr-3 text-xl">{option.icon}</Text>
                  )}
                  <Text
                    className={`flex-1 ${
                      value === option.value
                        ? 'text-primary-600 font-medium'
                        : 'text-gray-900 dark:text-white'
                    }`}
                  >
                    {option.label}
                  </Text>
                  {value === option.value && (
                    <Check size={20} color="#7C3AED" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default Select;
