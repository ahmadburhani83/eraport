import { NextResponse } from 'next/server';
import { getSessionUser, SESSION_COOKIE_NAME } from '@/lib/auth';
import { query } from '@/lib/db';

export async function POST() {
  const user = await getSessionUser();
  if (user) {
    await query('UPDATE public.user_login SET is_logged_in = 0, last_logged_out = NOW() WHERE id = $1', [user.id]).catch(() => {});
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE_NAME);
  return res;
}
