import React from 'react';
import { View, Text, Image } from 'react-native';
import { getInitials, getColorFromString } from '@utils/helpers';

interface AvatarProps {
  src?: string | null;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeStyles = {
  xs: { container: 'w-6 h-6', text: 'text-xs' },
  sm: { container: 'w-8 h-8', text: 'text-xs' },
  md: { container: 'w-10 h-10', text: 'text-sm' },
  lg: { container: 'w-12 h-12', text: 'text-base' },
  xl: { container: 'w-16 h-16', text: 'text-xl' },
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name = '',
  size = 'md',
  className,
}) => {
  const initials = getInitials(name);
  const backgroundColor = getColorFromString(name);
  const sizeStyle = sizeStyles[size];

  if (src) {
    return (
      <Image
        source={{ uri: src }}
        className={`${sizeStyle.container} rounded-full ${className || ''}`}
        resizeMode="cover"
      />
    );
  }

  return (
    <View
      style={{ backgroundColor }}
      className={`${
        sizeStyle.container
      } rounded-full items-center justify-center ${className || ''}`}
    >
      <Text className={`${sizeStyle.text} font-semibold text-white`}>
        {initials}
      </Text>
    </View>
  );
};

// Avatar Group Component
interface AvatarGroupProps {
  avatars: { src?: string; name: string }[];
  max?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

export const AvatarGroup: React.FC<AvatarGroupProps> = ({
  avatars,
  max = 4,
  size = 'sm',
}) => {
  const displayAvatars = avatars.slice(0, max);
  const remaining = avatars.length - max;

  return (
    <View className="flex-row">
      {displayAvatars.map((avatar, index) => (
        <View
          key={index}
          style={{ marginLeft: index > 0 ? -8 : 0 }}
          className="border-2 border-white rounded-full"
        >
          <Avatar src={avatar.src} name={avatar.name} size={size} />
        </View>
      ))}
      {remaining > 0 && (
        <View
          style={{ marginLeft: -8 }}
          className={`${sizeStyles[size].container} rounded-full items-center justify-center bg-gray-200 border-2 border-white`}
        >
          <Text
            className={`${sizeStyles[size].text} font-medium text-gray-600`}
          >
            +{remaining}
          </Text>
        </View>
      )}
    </View>
  );
};

export default Avatar;
