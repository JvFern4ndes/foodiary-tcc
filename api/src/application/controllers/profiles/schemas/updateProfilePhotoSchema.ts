import z from 'zod';

export const updateProfilePhotoSchema = z.object({
	file: z.object({
		size: z.number().min(1, '"file.size" must be greater than 0'),
	}),
});

export type UpdateProfilePhotoBody = z.infer<typeof updateProfilePhotoSchema>;

