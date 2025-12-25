import React, { forwardRef, useState } from 'react';
import {
  View,
  TextInput as RNTextInput,
  Text,
  TextInputProps as RNTextInputProps,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';

interface TextInputProps extends RNTextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  disabled?: boolean;
  containerClassName?: string;
}

export const TextInput = forwardRef<RNTextInput, TextInputProps>(
  (
    {
      label,
      error,
      hint,
      leftIcon,
      rightIcon,
      disabled = false,
      secureTextEntry,
      containerClassName,
      className,
      ...props
    },
    ref,
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const isPassword = secureTextEntry !== undefined;
    const hasError = !!error;

    return (
      <View className={`mb-4 ${containerClassName || ''}`}>
        {label && (
          <Text className="text-sm font-medium text-gray-700 mb-1.5 dark:text-gray-300">
            {label}
          </Text>
        )}

        <Pressable
          className={`
            flex-row items-center
            bg-gray-50 dark:bg-gray-800
            border-2 rounded-xl px-4
            ${
              isFocused
                ? 'border-primary-500 bg-white dark:bg-gray-900'
                : hasError
                ? 'border-red-500'
                : 'border-gray-200 dark:border-gray-700'
            }
            ${disabled ? 'opacity-50' : ''}
          `}
        >
          {leftIcon && <View className="mr-3">{leftIcon}</View>}

          <RNTextInput
            ref={ref}
            className={`
              flex-1 py-3.5 text-base text-gray-900 dark:text-white
              ${className || ''}
            `}
            placeholderTextColor="#9CA3AF"
            editable={!disabled}
            secureTextEntry={isPassword && !showPassword}
            onFocus={e => {
              setIsFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={e => {
              setIsFocused(false);
              props.onBlur?.(e);
            }}
            {...props}
          />

          {isPassword ? (
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              className="ml-3 p-1"
            >
              {showPassword ? (
                <EyeOff size={20} color="#9CA3AF" />
              ) : (
                <Eye size={20} color="#9CA3AF" />
              )}
            </TouchableOpacity>
          ) : rightIcon ? (
            <View className="ml-3">{rightIcon}</View>
          ) : null}
        </Pressable>

        {error && <Text className="text-sm text-red-500 mt-1.5">{error}</Text>}

        {hint && !error && (
          <Text className="text-sm text-gray-500 mt-1.5">{hint}</Text>
        )}
      </View>
    );
  },
);

TextInput.displayName = 'TextInput';

export default TextInput;
