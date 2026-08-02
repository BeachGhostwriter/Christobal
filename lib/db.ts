import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

let _sql: NeonQueryFunction<false, false> | null = null;

function getDb(): NeonQueryFunction<false, false> {
  if (!_sql) {
    const connectionString = process.env.DATABASE_URL || process.env.CHRISTOBAL_DATABASE_URL;
    if (!connectionString) throw new Error('DATABASE_URL or CHRISTOBAL_DATABASE_URL is not set');
    _sql = neon(connectionString);
  }
  return _sql;
}

export const sql: NeonQueryFunction<false, false> = new Proxy(
  {} as NeonQueryFunction<false, false>,
  {
    apply(_t, thisArg, args) {
      return (getDb() as Function).apply(thisArg, args);
    },
    get(_t, prop) {
      return (getDb() as unknown as Record<string, unknown>)[prop as string];
    },
  }
);
