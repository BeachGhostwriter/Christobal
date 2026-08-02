import { neon } from '@neondatabase/serverless';
import bcrypt from 'bcryptjs';

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) throw new Error('Set DATABASE_URL before running this script');

const sql = neon(DATABASE_URL);

async function main() {
  const email    = process.env.ADMIN_EMAIL    || 'admin@christobal.com';
  const password = process.env.ADMIN_PASSWORD || 'Christobal2024!';
  const name     = process.env.ADMIN_NAME     || 'Admin';

  const hash = await bcrypt.hash(password, 12);

  await sql`
    INSERT INTO users (email, password_hash, name, role)
    VALUES (${email}, ${hash}, ${name}, 'admin')
    ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash
  `;

  console.log(`✓ Admin user created: ${email}`);
  console.log(`  Password: ${password}`);
  console.log('  Change this password after first login!');
}

main().catch(console.error);
