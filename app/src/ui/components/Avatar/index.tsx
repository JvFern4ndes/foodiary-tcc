import { theme } from '@ui/styles/theme';
import React, { useState } from 'react';
import { Image, ImageStyle, StyleProp, View } from 'react-native';
import { AppText } from '../AppText';
import { styles } from './styles';

interface AvatarProps {
  photoURL?: string | null;
  name?: string;
  size?: number;
  style?: StyleProp<ImageStyle>;
}

export function Avatar({ photoURL, name, size = 80, style }: AvatarProps) {
  const [imageError, setImageError] = useState(false);

  const shouldShowPlaceholder = !photoURL || imageError;

  const avatarStyle = [
    styles.avatar,
    { width: size, height: size, borderRadius: size / 2 },
    style,
  ];

  if (shouldShowPlaceholder) {
    // Obtém as iniciais do nome
    const initials = name
      ? name
          .split(' ')
          .map((word) => word[0])
          .join('')
          .substring(0, 2)
          .toUpperCase()
      : '?';

    return (
      <View style={[avatarStyle, styles.placeholder]}>
        <AppText
          size="lg"
          weight="semiBold"
          color={theme.colors.lime[700]}
          style={styles.initials}
        >
          {initials}
        </AppText>
      </View>
    );
  }

  return (
    <Image
      source={{ uri: photoURL }}
      style={avatarStyle}
      onError={() => setImageError(true)}
    />
  );
}

