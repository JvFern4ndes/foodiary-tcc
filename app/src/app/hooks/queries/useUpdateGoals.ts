import { GoalsService } from '@app/services/GoalsService';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useUpdateGoals() {
  const queryClient = useQueryClient();

  const { mutateAsync, isPending } = useMutation({
    mutationFn: (payload: GoalsService.UpdatePayload) => GoalsService.update(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['account'] });
      queryClient.invalidateQueries({ queryKey: ['meals'] });
    },
  });

  return {
    updateGoals: mutateAsync,
    isUpdating: isPending,
  };
}

