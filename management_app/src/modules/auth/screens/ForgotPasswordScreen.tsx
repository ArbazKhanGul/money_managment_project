import React, { useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Mail, CheckCircle } from 'lucide-react-native';
import type { AuthStackScreenProps } from '@app-types/navigation.types';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormData,
} from '@utils/validation';
import { useForgotPassword } from '@hooks/useAuth';
import Button from '@shared/components/ui/Button';
import TextInput from '@shared/components/ui/TextInput';

type NavigationProp = AuthStackScreenProps<'ForgotPassword'>['navigation'];

const ForgotPasswordScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const forgotPasswordMutation = useForgotPassword();
  const [emailSent, setEmailSent] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = (data: ForgotPasswordFormData) => {
    forgotPasswordMutation.mutate(data.email, {
      onSuccess: () => {
        setEmailSent(true);
      },
    });
  };

  if (emailSent) {
    return (
      <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
        <View className="flex-1 px-6 pt-4">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="w-10 h-10 items-center justify-center -ml-2"
          >
            <ArrowLeft size={24} color="#1F2937" />
          </TouchableOpacity>

          <View className="flex-1 items-center justify-center px-6">
            <View className="w-20 h-20 bg-green-100 rounded-full items-center justify-center mb-6">
              <CheckCircle size={48} color="#10B981" />
            </View>

            <Text className="text-2xl font-bold text-gray-900 dark:text-white text-center mb-3">
              Check your email
            </Text>

            <Text className="text-gray-500 text-center mb-8">
              We've sent password reset instructions to{'\n'}
              <Text className="font-medium text-gray-700">
                {getValues('email')}
              </Text>
            </Text>

            <Button
              title="Back to Sign In"
              onPress={() => navigation.navigate('Login')}
              fullWidth
              size="lg"
            />

            <TouchableOpacity
              className="mt-4"
              onPress={() => forgotPasswordMutation.mutate(getValues('email'))}
            >
              <Text className="text-primary-600 font-medium">
                Didn't receive email? Resend
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View className="px-6 pt-4">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="w-10 h-10 items-center justify-center -ml-2"
          >
            <ArrowLeft size={24} color="#1F2937" />
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View className="flex-1 px-6 pt-8">
          <Text className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Forgot Password?
          </Text>
          <Text className="text-gray-500 mb-8">
            Enter your email address and we'll send you instructions to reset
            your password.
          </Text>

          {/* Form */}
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                label="Email"
                placeholder="Enter your email"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                leftIcon={<Mail size={20} color="#9CA3AF" />}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.email?.message}
              />
            )}
          />

          <Button
            title="Send Reset Link"
            onPress={handleSubmit(onSubmit)}
            loading={forgotPasswordMutation.isPending}
            fullWidth
            size="lg"
            className="mt-4"
          />

          <TouchableOpacity
            className="mt-6 self-center"
            onPress={() => navigation.navigate('Login')}
          >
            <Text className="text-primary-600 font-medium">
              Back to Sign In
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ForgotPasswordScreen;
