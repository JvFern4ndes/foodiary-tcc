import { MealsService } from '@app/services/MealsService';
import { useMutation, useQueryClient } from '@tanstack/react-query';

type CreateMealParams = {
  file: {
    uri: string;
    type: string;
    name: string;
    size: number;
  };
};

export function useCreateMeal() {
  const queryClient = useQueryClient();

  const { mutateAsync, isPending, error } = useMutation({
    mutationFn: async ({ file }: CreateMealParams) => {
      console.log('useCreateMeal - Starting with file:', file);

      // 1. Create meal and get upload signature
      console.log('useCreateMeal - Calling createMeal API...');
      const response = await MealsService.createMeal({
        file: {
          size: file.size,
          type: file.type,
        },
      });

      console.log('useCreateMeal - API Response:', response);

      if (!response || !response.uploadSignature) {
        throw new Error('Invalid response from createMeal API: missing uploadSignature');
      }

      if (!response.uploadSignature.fields) {
        throw new Error('Invalid response from createMeal API: missing uploadSignature.fields');
      }

      const { mealId, uploadSignature } = response;

      // 2. Upload file to S3
      console.log('useCreateMeal - Uploading to S3...', uploadSignature.url);
      await MealsService.uploadToS3(uploadSignature, {
        uri: file.uri,
        type: file.type,
        name: file.name,
      });

      console.log('useCreateMeal - Upload complete');

      return { mealId };
    },
    onSuccess: () => {
      // Invalidate meals query to refetch the list
      queryClient.invalidateQueries({ queryKey: ['meals'] });
    },
  });

  return {
    createMeal: mutateAsync,
    isCreating: isPending,
    error,
  };
}

