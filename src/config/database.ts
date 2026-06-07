import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { env } from './environment';

// Cliente de conexión usando postgres.js
const queryClient = postgres(env.DATABASE_URL);

// Instancia de Drizzle ORM lista para ser exportada y usada en los Repositories
export const db = drizzle(queryClient);
