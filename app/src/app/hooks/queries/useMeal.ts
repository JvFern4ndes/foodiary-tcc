import { MealsService } from '@app/services/MealsService';
import { useQuery } from '@tanstack/react-query';

export function useMeal(mealId: string, options?: { enabled?: boolean }) {
  const { data, isLoading, isFetching, refetch } = useQuery({
    staleTime: Infinity,
    queryKey: ['meal', mealId],
    enabled: options?.enabled !== false && !!mealId,
    queryFn: async () => {
      const meal = await MealsService.getMealById(mealId);
      return meal;
    },
  });

  return {
    meal: data,
    isLoading: isLoading || isFetching,
    refetch,
  };
}

