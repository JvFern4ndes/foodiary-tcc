import { useAccount } from '@app/hooks/queries/useAccount';
import { GoalStats } from '@ui/components/GoalStats';
import React, { useMemo } from 'react';
import { View } from 'react-native';

import { useHomeContext } from '../../context/useHomeContext';
import { styles } from './styles';

export function CurrentGoal() {
  const { account } = useAccount();
  const { meals, isLoading } = useHomeContext();

  const summary = useMemo(() => {
    return meals.flatMap(meal => meal.foods).reduce(
      (acc, food) => ({
        calories: acc.calories + Math.floor(food.calories),
        proteins: acc.proteins + Math.floor(food.proteins),
        carbohydrates: acc.carbohydrates + Math.floor(food.carbohydrates),
        fats: acc.fats + Math.floor(food.fats),
      }),
      { calories: 0, proteins: 0, carbohydrates: 0, fats: 0 },
    );
  }, [meals]);

  return (
    <View style={[styles.container, { opacity: isLoading ? 0.5 : 1 }]}>
      <GoalStats
        calories={{ goal: account!.goal.calories, current: summary.calories }}
        proteins={{ goal: account!.goal.proteins, current: summary.proteins }}
        carbohydrates={{ goal: account!.goal.carbohydrates, current: summary.carbohydrates }}
        fats={{ goal: account!.goal.fats, current: summary.fats }}
      />
    </View>
  );
}
