import React from 'react';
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
import { ArrowLeft, Users, Type, FileText } from 'lucide-react-native';
import type { GroupsStackScreenProps } from '@app-types/navigation.types';
import { groupSchema, type GroupFormData } from '@utils/validation';
import { useCreateGroup } from '@hooks/useGroups';
import Button from '@shared/components/ui/Button';
import TextInput from '@shared/components/ui/TextInput';
import Card from '@shared/components/ui/Card';

type NavigationProp = GroupsStackScreenProps<'CreateGroup'>['navigation'];

const groupTypes = [
  {
    value: 'trip',
    label: '✈️ Trip',
    description: 'For vacation or travel expenses',
  },
  { value: 'home', label: '🏠 Home', description: 'Shared living expenses' },
  {
    value: 'couple',
    label: '💑 Couple',
    description: 'Expenses with your partner',
  },
  { value: 'event', label: '🎉 Event', description: 'One-time event or party' },
  { value: 'other', label: '📁 Other', description: 'General expense sharing' },
];

const CreateGroupScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const createGroupMutation = useCreateGroup();

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<GroupFormData>({
    resolver: zodResolver(groupSchema),
    defaultValues: {
      name: '',
      description: '',
      type: 'other',
      currency: 'INR',
    },
  });

  const selectedType = watch('type');

  const onSubmit = (data: GroupFormData) => {
    createGroupMutation.mutate(data, {
      onSuccess: response => {
        const groupId = response.data?._id;
        if (groupId) {
          navigation.replace('GroupDetail', { groupId });
        } else {
          navigation.goBack();
        }
      },
    });
  };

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
            Create Group
          </Text>
        </View>

        <ScrollView
          className="flex-1 px-6"
          contentContainerStyle={{ paddingVertical: 24 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Group Icon */}
          <View className="items-center mb-6">
            <View className="w-20 h-20 bg-primary-100 rounded-3xl items-center justify-center">
              <Users size={40} color="#7C3AED" />
            </View>
            <TouchableOpacity className="mt-3">
              <Text className="text-primary-600 font-medium">Choose icon</Text>
            </TouchableOpacity>
          </View>

          {/* Group Name */}
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                label="Group Name"
                placeholder="e.g., Weekend Trip"
                leftIcon={<Type size={20} color="#9CA3AF" />}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.name?.message}
              />
            )}
          />

          {/* Description */}
          <Controller
            control={control}
            name="description"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                label="Description (optional)"
                placeholder="Add a description..."
                leftIcon={<FileText size={20} color="#9CA3AF" />}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.description?.message}
                multiline
                numberOfLines={3}
              />
            )}
          />

          {/* Group Type */}
          <Text className="text-gray-700 dark:text-gray-300 font-medium mb-3">
            Group Type
          </Text>
          <View className="mb-6">
            {groupTypes.map(type => (
              <TouchableOpacity
                key={type.value}
                onPress={() => setValue('type', type.value)}
                activeOpacity={0.7}
              >
                <Card
                  className={`mb-2 ${
                    selectedType === type.value
                      ? 'border-2 border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                      : ''
                  }`}
                >
                  <View className="flex-row items-center">
                    <Text className="text-2xl mr-3">
                      {type.label.split(' ')[0]}
                    </Text>
                    <View className="flex-1">
                      <Text className="text-gray-900 dark:text-white font-medium">
                        {type.label.split(' ').slice(1).join(' ')}
                      </Text>
                      <Text className="text-gray-500 text-sm">
                        {type.description}
                      </Text>
                    </View>
                    {selectedType === type.value && (
                      <View className="w-6 h-6 bg-primary-600 rounded-full items-center justify-center">
                        <Text className="text-white text-sm">✓</Text>
                      </View>
                    )}
                  </View>
                </Card>
              </TouchableOpacity>
            ))}
          </View>

          {/* Create Button */}
          <Button
            title="Create Group"
            onPress={handleSubmit(onSubmit)}
            loading={createGroupMutation.isPending}
            fullWidth
            size="lg"
          />

          <Text className="text-gray-500 text-center text-sm mt-4">
            You can invite members after creating the group
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default CreateGroupScreen;
