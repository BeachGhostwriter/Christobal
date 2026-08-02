import { NextRequest, NextResponse } from 'next/server';
import { scryptSync, timingSafeEqual } from 'crypto';
import { sql } from '@/lib/db';
import { createSession } from '@/lib/auth';

function verifyScrypt(password: string, stored: string): boolean {
  const [salt, hashHex] = stored.split(':');
  if (!salt || !hashHex) return false;
  const hash = scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(hashHex, 'hex');
  if (storedBuf.length !== hash.length) return false;
  return timingSafeEqual(storedBuf, hash);
}

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const rows = await sql`
      SELECT email, name, password_hash
      FROM christobal_users
      WHERE lower(email) = lower(${email.toLowerCase().trim()})
      LIMIT 1
    `;

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    const user = rows[0];
    const valid = verifyScrypt(password, user.password_hash);

    if (!valid) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    await createSession({
      userId: 0,
      email: user.email,
      role: 'admin',
      name: user.name || user.email,
      clientId: null,
    });

    return NextResponse.json({ ok: true, role: 'admin', name: user.name || user.email });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
