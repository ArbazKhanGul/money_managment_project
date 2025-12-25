import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  FlatList,
  Dimensions,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { storage } from '@utils/storage';
import { STORAGE_KEYS } from '@config/constants';
import Button from '@shared/components/ui/Button';

const { width } = Dimensions.get('window');

interface OnboardingSlide {
  id: string;
  emoji: string;
  title: string;
  description: string;
  color: string;
}

const slides: OnboardingSlide[] = [
  {
    id: '1',
    emoji: '💰',
    title: 'Split Expenses',
    description:
      'Easily split bills with friends, family, and roommates. No more awkward money conversations!',
    color: '#7C3AED',
  },
  {
    id: '2',
    emoji: '📊',
    title: 'Track Spending',
    description:
      'Monitor your expenses across categories and accounts. Know exactly where your money goes.',
    color: '#3B82F6',
  },
  {
    id: '3',
    emoji: '🎯',
    title: 'Set Goals',
    description:
      'Create savings goals for your dreams. Track progress and celebrate when you achieve them.',
    color: '#10B981',
  },
  {
    id: '4',
    emoji: '📈',
    title: 'Budget Smart',
    description:
      'Set budgets for different categories and get alerts before you overspend.',
    color: '#F59E0B',
  },
];

interface OnboardingScreenProps {
  onComplete: () => void;
}

const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleComplete = () => {
    storage.set(STORAGE_KEYS.HAS_ONBOARDED, 'true');
    onComplete();
  };

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      handleComplete();
    }
  };

  const handleSkip = () => {
    handleComplete();
  };

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems[0]) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = useRef({
    viewAreaCoveragePercentThreshold: 50,
  }).current;

  const renderSlide = ({ item }: { item: OnboardingSlide }) => (
    <View className="items-center justify-center px-8" style={{ width }}>
      <View
        className="w-32 h-32 rounded-full items-center justify-center mb-8"
        style={{ backgroundColor: `${item.color}20` }}
      >
        <Text className="text-7xl">{item.emoji}</Text>
      </View>
      <Text className="text-3xl font-bold text-gray-900 dark:text-white text-center mb-4">
        {item.title}
      </Text>
      <Text className="text-gray-500 text-lg text-center leading-7">
        {item.description}
      </Text>
    </View>
  );

  const renderDots = () => (
    <View className="flex-row justify-center items-center my-8">
      {slides.map((_, index) => {
        const inputRange = [
          (index - 1) * width,
          index * width,
          (index + 1) * width,
        ];

        const dotWidth = scrollX.interpolate({
          inputRange,
          outputRange: [8, 24, 8],
          extrapolate: 'clamp',
        });

        const opacity = scrollX.interpolate({
          inputRange,
          outputRange: [0.3, 1, 0.3],
          extrapolate: 'clamp',
        });

        return (
          <Animated.View
            key={index}
            className="h-2 rounded-full mx-1"
            style={{
              width: dotWidth,
              opacity,
              backgroundColor: slides[currentIndex].color,
            }}
          />
        );
      })}
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
      {/* Skip Button */}
      <View className="flex-row justify-end px-6 pt-4">
        <TouchableOpacity onPress={handleSkip}>
          <Text className="text-gray-500 font-medium">Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Slides */}
      <View className="flex-1 justify-center">
        <Animated.FlatList
          ref={flatListRef}
          data={slides}
          keyExtractor={item => item.id}
          renderItem={renderSlide}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          bounces={false}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: false },
          )}
          scrollEventThrottle={16}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
        />
      </View>

      {/* Pagination Dots */}
      {renderDots()}

      {/* Bottom Actions */}
      <View className="px-6 pb-8">
        <Button
          title={currentIndex === slides.length - 1 ? 'Get Started' : 'Next'}
          onPress={handleNext}
          fullWidth
          size="lg"
          style={{ backgroundColor: slides[currentIndex].color }}
        />
      </View>
    </SafeAreaView>
  );
};

export default OnboardingScreen;
