import { neon } from '@neondatabase/serverless';

const connectionString = process.env.DATABASE_URL || process.env.CHRISTOBAL_DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL or CHRISTOBAL_DATABASE_URL environment variable is not set');
}

export const sql = neon(connectionString);
