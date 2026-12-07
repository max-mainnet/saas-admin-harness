import { z } from 'zod';

export const AuthUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: z.enum(['super_admin', 'admin', 'member']),
  avatarUrl: z.string().url().optional(),
  title: z.string().max(60).optional(),
  timezone: z.string().max(60).optional(),
  bio: z.string().max(240).optional(),
  provider: z.enum(['email', 'google']).optional(),
});
export type AuthUser = z.infer<typeof AuthUserSchema>;

export const UpdateProfileInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Display name must be at least 2 characters')
    .max(60, 'Display name must be at most 60 characters'),
  title: z.string().trim().max(60, 'Job title must be at most 60 characters'),
  timezone: z.string().trim().min(1),
  bio: z.string().trim().max(240, 'Bio must be at most 240 characters'),
});
export type UpdateProfileInput = z.infer<typeof UpdateProfileInputSchema>;

export const GoogleLoginInputSchema = z.object({
  email: z.string().trim().email(),
  name: z.string().trim().min(1),
  avatarUrl: z.string().url().optional(),
  googleSub: z.string().min(1),
});
export type GoogleLoginInput = z.infer<typeof GoogleLoginInputSchema>;

export const LoginInputSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});
export type LoginInput = z.infer<typeof LoginInputSchema>;

export const SendCodeInputSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
});
export type SendCodeInput = z.infer<typeof SendCodeInputSchema>;

export const SendCodeResponseSchema = z.object({
  email: z.string().email(),
  sent: z.literal(true),
  demoCode: z.string(),
});
export type SendCodeResponse = z.infer<typeof SendCodeResponseSchema>;

export const RegisterInputSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  code: z.string().trim().length(6, 'Verification code must be 6 digits'),
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});
export type RegisterInput = z.infer<typeof RegisterInputSchema>;

export const AuthResponseSchema = z.object({
  token: z.string(),
  user: AuthUserSchema,
});
export type AuthResponse = z.infer<typeof AuthResponseSchema>;
