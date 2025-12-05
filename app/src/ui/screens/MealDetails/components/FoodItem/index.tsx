import { Meal } from '@app/types/Meal';
import { AppText } from '@ui/components/AppText';
import { theme } from '@ui/styles/theme';
import React from 'react';
import { View } from 'react-native';
import { styles } from './styles';

interface IFoodItemProps {
  food: Meal['foods'][0];
  isLast: boolean;
}

export function FoodItem({ food, isLast }: IFoodItemProps) {
  return (
    <View style={[styles.container, !isLast && styles.withBorder]}>
      <AppText weight="regular" size="base" color={theme.colors.black[700]}>
        {food.quantity} {food.name}
      </AppText>
    </View>
  );
}

