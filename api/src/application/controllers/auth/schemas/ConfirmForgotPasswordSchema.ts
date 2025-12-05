import z from 'zod';

export const ConfirmForgotPasswordSchema = z.object({
	email: z.string().min(1, '"email" is required').email('Invalid email'),
	confirmationCode: z.string().min(6, '"confirmationCode" should be 6 characters long'),
	password: z.string().min(8, '"password" should be at least 8 characters long'),
});

export type ConfirmForgotPasswordBody = z.infer<typeof ConfirmForgotPasswordSchema>;
