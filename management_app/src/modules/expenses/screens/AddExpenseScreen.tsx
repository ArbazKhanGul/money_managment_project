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
import { useNavigation, useRoute } from '@react-navigation/native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  DollarSign,
  FileText,
  Calendar,
  Users,
  Tag,
} from 'lucide-react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import type { GroupsStackScreenProps } from '@app-types/navigation.types';
import { expenseSchema, type ExpenseFormData } from '@utils/validation';
import { useCreateExpense } from '@hooks/useExpenses';
import { useGroup } from '@hooks/useGroups';
import { EXPENSE_CATEGORIES, SPLIT_TYPES } from '@config/constants';
import Button from '@shared/components/ui/Button';
import TextInput from '@shared/components/ui/TextInput';
import Card from '@shared/components/ui/Card';
import Avatar from '@shared/components/ui/Avatar';
import { FullScreenLoader } from '@shared/components/ui/Loading';

type NavigationProp = GroupsStackScreenProps<'AddExpense'>['navigation'];
type RouteProp = GroupsStackScreenProps<'AddExpense'>['route'];

const AddExpenseScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp>();
  const { groupId } = route.params || {};

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedPayer, setSelectedPayer] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('other');
  const [selectedSplitType, setSelectedSplitType] = useState('equal');

  const { data: groupData, isLoading: groupLoading } = useGroup(groupId || '');
  const createExpenseMutation = useCreateExpense();

  const group = groupData?.data;
  const members = group?.members || [];

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      description: '',
      amount: 0,
      date: new Date(),
      category: 'other',
      splitType: 'equal',
      group: groupId,
    },
  });

  const selectedDate = watch('date');

  const onSubmit = (data: ExpenseFormData) => {
    createExpenseMutation.mutate(
      {
        ...data,
        paidBy: selectedPayer,
        category: selectedCategory,
        splitType: selectedSplitType,
        group: groupId,
      },
      {
        onSuccess: () => {
          navigation.goBack();
        },
      },
    );
  };

  if (groupLoading && groupId) {
    return <FullScreenLoader message="Loading group..." />;
  }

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
            Add Expense
          </Text>
        </View>

        <ScrollView
          className="flex-1 px-6"
          contentContainerStyle={{ paddingVertical: 24 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Amount */}
          <View className="items-center mb-8">
            <Text className="text-gray-500 text-sm mb-2">Amount</Text>
            <Controller
              control={control}
              name="amount"
              render={({ field: { onChange, value } }) => (
                <View className="flex-row items-center">
                  <Text className="text-4xl font-bold text-gray-900 dark:text-white mr-2">
                    ₹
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

          {/* Paid By */}
          {members.length > 0 && (
            <>
              <Text className="text-gray-700 dark:text-gray-300 font-medium mb-3">
                Paid by
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="mb-6"
              >
                {members.map(member => (
                  <TouchableOpacity
                    key={member.user?._id || member._id}
                    onPress={() =>
                      setSelectedPayer(member.user?._id || member._id)
                    }
                    className="mr-3 items-center"
                  >
                    <View
                      className={`p-1 rounded-full ${
                        selectedPayer === (member.user?._id || member._id)
                          ? 'border-2 border-primary-500'
                          : ''
                      }`}
                    >
                      <Avatar
                        name={member.user?.name || 'User'}
                        imageUrl={member.user?.avatar}
                        size="md"
                      />
                    </View>
                    <Text
                      className={`text-sm mt-1 ${
                        selectedPayer === (member.user?._id || member._id)
                          ? 'text-primary-600 font-medium'
                          : 'text-gray-600'
                      }`}
                    >
                      {member.user?.name?.split(' ')[0] || 'User'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </>
          )}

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
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mb-6"
          >
            {EXPENSE_CATEGORIES.map(category => (
              <TouchableOpacity
                key={category.value}
                onPress={() => setSelectedCategory(category.value)}
                className={`mr-2 px-4 py-2 rounded-xl ${
                  selectedCategory === category.value
                    ? 'bg-primary-600'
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
          </ScrollView>

          {/* Split Type */}
          <Text className="text-gray-700 dark:text-gray-300 font-medium mb-3">
            Split Type
          </Text>
          <View className="flex-row mb-6">
            {SPLIT_TYPES.map(split => (
              <TouchableOpacity
                key={split.value}
                onPress={() => setSelectedSplitType(split.value)}
                className={`flex-1 mx-1 py-3 rounded-xl items-center ${
                  selectedSplitType === split.value
                    ? 'bg-primary-600'
                    : 'bg-white dark:bg-gray-800'
                }`}
              >
                <Text
                  className={
                    selectedSplitType === split.value
                      ? 'text-white font-medium'
                      : 'text-gray-700'
                  }
                >
                  {split.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Submit Button */}
          <Button
            title="Add Expense"
            onPress={handleSubmit(onSubmit)}
            loading={createExpenseMutation.isPending}
            fullWidth
            size="lg"
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AddExpenseScreen;
