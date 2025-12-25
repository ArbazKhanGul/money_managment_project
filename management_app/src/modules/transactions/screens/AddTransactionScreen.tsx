import React, { useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  DollarSign,
  FileText,
  Calendar,
  Wallet,
  Tag,
  ArrowUpRight,
  ArrowDownLeft,
} from 'lucide-react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import type { TransactionsStackScreenProps } from '@app-types/navigation.types';
import { transactionSchema, type TransactionFormData } from '@utils/validation';
import { useCreateTransaction } from '@hooks/useTransactions';
import { useAccounts } from '@hooks/useAccounts';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@config/constants';
import Button from '@shared/components/ui/Button';
import TextInput from '@shared/components/ui/TextInput';
import Card from '@shared/components/ui/Card';
import { ContentLoader } from '@shared/components/ui/Loading';

type NavigationProp =
  TransactionsStackScreenProps<'AddTransaction'>['navigation'];

const AddTransactionScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [transactionType, setTransactionType] = useState<'expense' | 'income'>(
    'expense',
  );
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('other');

  const { data: accountsData, isLoading: accountsLoading } = useAccounts();
  const createTransactionMutation = useCreateTransaction();

  const accounts = accountsData?.data || [];

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<TransactionFormData>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      description: '',
      amount: 0,
      type: 'expense',
      date: new Date(),
      category: 'other',
    },
  });

  const selectedDate = watch('date');

  const onSubmit = (data: TransactionFormData) => {
    createTransactionMutation.mutate(
      {
        ...data,
        type: transactionType,
        account: selectedAccount || undefined,
        category: selectedCategory,
      },
      {
        onSuccess: () => {
          navigation.goBack();
        },
      },
    );
  };

  const categories =
    transactionType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-900">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View className="flex-row items-center px-6 py-4 bg-white dark:bg-gray-800 border-b border-gray-100">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="w-10 h-10 items-center justify-center -ml-2 mr-2"
          >
            <ArrowLeft size={24} color="#1F2937" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-gray-900 dark:text-white">
            Add Transaction
          </Text>
        </View>

        <ScrollView
          className="flex-1 px-6"
          contentContainerStyle={{ paddingVertical: 24 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Transaction Type Toggle */}
          <View className="flex-row mb-6 bg-gray-100 rounded-xl p-1">
            <TouchableOpacity
              className={`flex-1 flex-row items-center justify-center py-3 rounded-lg ${
                transactionType === 'expense' ? 'bg-red-500' : ''
              }`}
              onPress={() => {
                setTransactionType('expense');
                setSelectedCategory('other');
              }}
            >
              <ArrowUpRight
                size={20}
                color={transactionType === 'expense' ? 'white' : '#6B7280'}
              />
              <Text
                className={`ml-2 font-medium ${
                  transactionType === 'expense' ? 'text-white' : 'text-gray-600'
                }`}
              >
                Expense
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`flex-1 flex-row items-center justify-center py-3 rounded-lg ${
                transactionType === 'income' ? 'bg-green-500' : ''
              }`}
              onPress={() => {
                setTransactionType('income');
                setSelectedCategory('salary');
              }}
            >
              <ArrowDownLeft
                size={20}
                color={transactionType === 'income' ? 'white' : '#6B7280'}
              />
              <Text
                className={`ml-2 font-medium ${
                  transactionType === 'income' ? 'text-white' : 'text-gray-600'
                }`}
              >
                Income
              </Text>
            </TouchableOpacity>
          </View>

          {/* Amount */}
          <View className="items-center mb-8">
            <Text className="text-gray-500 text-sm mb-2">Amount</Text>
            <Controller
              control={control}
              name="amount"
              render={({ field: { onChange, value } }) => (
                <View className="flex-row items-center">
                  <Text
                    className={`text-4xl font-bold mr-2 ${
                      transactionType === 'income'
                        ? 'text-green-600'
                        : 'text-red-600'
                    }`}
                  >
                    {transactionType === 'income' ? '+' : '-'}₹
                  </Text>
                  <TextInput
                    placeholder="0.00"
                    keyboardType="decimal-pad"
                    value={value > 0 ? String(value) : ''}
                    onChangeText={text => onChange(parseFloat(text) || 0)}
                    className="text-4xl font-bold text-center border-0 bg-transparent"
                    containerClassName="flex-1 mb-0"
                  />
                </View>
              )}
            />
            {errors.amount && (
              <Text className="text-red-500 text-sm mt-1">
                {errors.amount.message}
              </Text>
            )}
          </View>

          {/* Description */}
          <Controller
            control={control}
            name="description"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                label="Description"
                placeholder="What was this for?"
                leftIcon={<FileText size={20} color="#9CA3AF" />}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.description?.message}
              />
            )}
          />

          {/* Account Selection */}
          <Text className="text-gray-700 dark:text-gray-300 font-medium mb-3">
            Account
          </Text>
          <ContentLoader isLoading={accountsLoading}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="mb-6"
            >
              {accounts.map(account => (
                <TouchableOpacity
                  key={account._id}
                  onPress={() => setSelectedAccount(account._id)}
                  className={`mr-3 px-4 py-3 rounded-xl ${
                    selectedAccount === account._id
                      ? 'bg-primary-600'
                      : 'bg-white dark:bg-gray-800'
                  }`}
                >
                  <View className="flex-row items-center">
                    <Wallet
                      size={18}
                      color={
                        selectedAccount === account._id ? 'white' : '#6B7280'
                      }
                    />
                    <Text
                      className={`ml-2 ${
                        selectedAccount === account._id
                          ? 'text-white font-medium'
                          : 'text-gray-700'
                      }`}
                    >
                      {account.name}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </ContentLoader>

          {/* Date */}
          <Text className="text-gray-700 dark:text-gray-300 font-medium mb-3">
            Date
          </Text>
          <TouchableOpacity onPress={() => setShowDatePicker(true)}>
            <Card className="flex-row items-center mb-6">
              <Calendar size={20} color="#9CA3AF" />
              <Text className="flex-1 ml-3 text-gray-900 dark:text-white">
                {selectedDate.toLocaleDateString('en-IN', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </Text>
            </Card>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display="default"
              onChange={(event, date) => {
                setShowDatePicker(false);
                if (date) {
                  setValue('date', date);
                }
              }}
            />
          )}

          {/* Category */}
          <Text className="text-gray-700 dark:text-gray-300 font-medium mb-3">
            Category
          </Text>
          <View className="flex-row flex-wrap mb-6">
            {categories.map(category => (
              <TouchableOpacity
                key={category.value}
                onPress={() => setSelectedCategory(category.value)}
                className={`mr-2 mb-2 px-4 py-2 rounded-xl ${
                  selectedCategory === category.value
                    ? transactionType === 'income'
                      ? 'bg-green-600'
                      : 'bg-primary-600'
                    : 'bg-white dark:bg-gray-800'
                }`}
              >
                <View className="flex-row items-center">
                  <Text className="mr-1">{category.icon}</Text>
                  <Text
                    className={
                      selectedCategory === category.value
                        ? 'text-white font-medium'
                        : 'text-gray-700'
                    }
                  >
                    {category.label}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Notes (Optional) */}
          <Controller
            control={control}
            name="notes"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                label="Notes (optional)"
                placeholder="Add any additional notes..."
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                multiline
                numberOfLines={3}
              />
            )}
          />

          {/* Submit Button */}
          <Button
            title={`Add ${transactionType === 'income' ? 'Income' : 'Expense'}`}
            onPress={handleSubmit(onSubmit)}
            loading={createTransactionMutation.isPending}
            fullWidth
            size="lg"
            className={transactionType === 'income' ? 'bg-green-600' : ''}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AddTransactionScreen;
