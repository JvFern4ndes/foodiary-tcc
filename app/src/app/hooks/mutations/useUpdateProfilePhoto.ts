import { ProfilesService } from '@app/services/ProfilesService';
import { AccountsService } from '@app/services/AccountsService';
import { useMutation, useQueryClient } from '@tanstack/react-query';

type UpdateProfilePhotoParams = {
  file: {
    uri: string;
    type: string;
    name: string;
    size: number;
  };
};

export function useUpdateProfilePhoto() {
  const queryClient = useQueryClient();

  const { mutateAsync, isPending, error } = useMutation({
    mutationFn: async ({ file }: UpdateProfilePhotoParams) => {
      console.log('useUpdateProfilePhoto - Starting with file:', file);

      // 1. Request upload signature and get photoURL
      console.log('useUpdateProfilePhoto - Calling updatePhoto API...');
      const response = await ProfilesService.updatePhoto({
        file: {
          size: file.size,
        },
      });

      console.log('useUpdateProfilePhoto - API Response:', response);

      if (!response || !response.uploadSignature) {
        throw new Error('Invalid response from updatePhoto API: missing uploadSignature');
      }

      const { uploadSignature, photoURL } = response;

      // Decode the base64 uploadSignature
      const decodedSignature = JSON.parse(atob(uploadSignature));

      if (!decodedSignature || !decodedSignature.fields) {
        throw new Error('Invalid decoded signature: missing fields');
      }

      // 2. Upload file to S3
      console.log('useUpdateProfilePhoto - Uploading to S3...', decodedSignature.url);
      await ProfilesService.uploadPhotoToS3(decodedSignature, {
        uri: file.uri,
        type: file.type,
        name: file.name,
      });

      console.log('useUpdateProfilePhoto - Upload complete');

      return { photoURL };
    },
    onSuccess: (data) => {
      // Update cache optimistically with new photoURL
      queryClient.setQueryData<AccountsService.GetMeResponse>(['account'], (oldData) => {
        if (!oldData) return oldData;
        
        return {
          ...oldData,
          profile: {
            ...oldData.profile,
            photoURL: data.photoURL,
          },
        };
      });

      // Invalidate to ensure data is fresh
      queryClient.invalidateQueries({ queryKey: ['account'] });
    },
  });

  return {
    updateProfilePhoto: mutateAsync,
    isUpdating: isPending,
    error,
  };
}

