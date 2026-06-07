import { z } from 'zod';

export const LoginSchema = z.object({
  email: z.string().email('Debe ser un correo válido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
});

export type LoginInput = z.infer<typeof LoginSchema>;

export const LoginResponseSchema = z.object({
  user: z.object({
    id: z.string(),
    email: z.string(),
  }),
  session: z.object({
    access_token: z.string(),
    refresh_token: z.string(),
    expires_in: z.number(),
  }),
});

// Esquema de respuesta para /me (el frontend lo usará para armar el menú)
export const AuthMeResponseSchema = z.object({
  user: z.object({
    id: z.string(),
    email: z.string(),
    role: z.string(),
    permissions: z.array(z.string()),
  }),
  navigation: z.object({
    sidebar: z.array(z.any()), // Será un array de items con o sin submenú
    bottomNav: z.array(z.any()),
  }),
});
