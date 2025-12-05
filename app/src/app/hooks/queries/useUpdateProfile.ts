import { ProfilesService } from '@app/services/ProfilesService';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  const { mutateAsync, isPending } = useMutation({
    mutationFn: ProfilesService.update,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['account'] });
    },
  });

  return {
    updateProfile: mutateAsync,
    isUpdating: isPending,
  };
}

