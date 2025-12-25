import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Calendar, Clock, X } from 'lucide-react-native';
import { format } from 'date-fns';

interface DatePickerProps {
  label?: string;
  value: Date;
  onChange: (date: Date) => void;
  mode?: 'date' | 'time' | 'datetime';
  minimumDate?: Date;
  maximumDate?: Date;
  error?: string;
  disabled?: boolean;
  placeholder?: string;
}

const DatePicker: React.FC<DatePickerProps> = ({
  label,
  value,
  onChange,
  mode = 'date',
  minimumDate,
  maximumDate,
  error,
  disabled = false,
  placeholder = 'Select date',
}) => {
  const [showPicker, setShowPicker] = useState(false);

  const formatValue = () => {
    if (!value) return placeholder;

    switch (mode) {
      case 'time':
        return format(value, 'hh:mm a');
      case 'datetime':
        return format(value, 'MMM dd, yyyy hh:mm a');
      default:
        return format(value, 'MMMM dd, yyyy');
    }
  };

  const handleChange = (event: any, selectedDate?: Date) => {
    setShowPicker(false);
    if (selectedDate) {
      onChange(selectedDate);
    }
  };

  return (
    <View className="mb-4">
      {label && (
        <Text className="text-gray-700 dark:text-gray-300 font-medium mb-2">
          {label}
        </Text>
      )}

      <TouchableOpacity
        onPress={() => !disabled && setShowPicker(true)}
        className={`flex-row items-center bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-3.5 border ${
          error ? 'border-red-500' : 'border-gray-200 dark:border-gray-700'
        } ${disabled ? 'opacity-50' : ''}`}
      >
        {mode === 'time' ? (
          <Clock size={20} color="#9CA3AF" />
        ) : (
          <Calendar size={20} color="#9CA3AF" />
        )}
        <Text
          className={`flex-1 ml-3 ${
            value ? 'text-gray-900 dark:text-white' : 'text-gray-400'
          }`}
        >
          {formatValue()}
        </Text>
      </TouchableOpacity>

      {error && <Text className="text-red-500 text-sm mt-1">{error}</Text>}

      {showPicker && (
        <DateTimePicker
          value={value || new Date()}
          mode={mode === 'datetime' ? 'date' : mode}
          display="default"
          onChange={handleChange}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
        />
      )}
    </View>
  );
};

export default DatePicker;
