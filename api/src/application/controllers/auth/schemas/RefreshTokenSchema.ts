import z from 'zod';

export const RefreshTokenSchema = z.object({
	refreshToken: z.string().min(1, '"refreshToken" is required'),
});

export type RefreshTokenBody = z.infer<typeof RefreshTokenSchema>;
