import { z } from 'zod';
import dotenv from 'dotenv';

// Cargar variables del archivo .env
dotenv.config();

// Definimos el esquema estricto de las variables de entorno esperadas
const envSchema = z.object({
  PORT: z.string().default('3000').transform(Number),
  HOST: z.string().default('0.0.0.0'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  
  SUPABASE_URL: z.string().url('Debe ser una URL válida de Supabase'),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, 'El Service Role Key es requerido para operaciones administrativas'),
  JWT_SECRET: z.string().min(1, 'El JWT Secret es necesario para validar los tokens'),
  
  DATABASE_URL: z.string().url('Debe ser un connection string válido de PostgreSQL'),
});

// Validamos y exportamos. Si falta alguna variable, la aplicación no arrancará y mostrará el error.
export const env = envSchema.parse(process.env);
