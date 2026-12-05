import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { SESSION_COOKIE_NAME, signSession, verifyUserPassword } from '@/lib/auth';

export async function GET() {
  try {
    const [schools, semesters] = await Promise.all([
      query<{ sekolah_id: string; nama: string; npsn: string }>('SELECT sekolah_id, nama, npsn FROM public.tabel_sekolah ORDER BY nama'),
      query<{ semester_id: string; nama_semester: string }>('SELECT semester_id, nama_semester FROM public.semester ORDER BY semester_id DESC'),
    ]);
    return NextResponse.json({ ok: true, schools, semesters });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      userid?: string;
      password?: string;
      sekolah_id?: string;
      semester_id?: string;
    };

    const userid = (body.userid ?? '').trim();
    const password = body.password ?? '';
    const semesterId = (body.semester_id ?? '').trim();

    if (!userid || !password || !semesterId) {
      return NextResponse.json({ ok: false, error: 'Username, password, dan semester wajib diisi.' }, { status: 400 });
    }

    const users = await query<{
      id: string;
      userid: string;
      password: string;
      salt: string | null;
      nama: string;
      level: string;
      ptk_id: string | null;
      is_active: number;
    }>('SELECT id, userid, password, salt, nama, level, ptk_id, is_active FROM public.user_login WHERE userid = $1 LIMIT 1', [userid]);

    const user = users[0];
    if (!user || !verifyUserPassword(password, user.password, user.salt)) {
      return NextResponse.json({ ok: false, error: 'Username atau Password salah.' }, { status: 401 });
    }
    if (user.is_active !== 1) {
      return NextResponse.json({ ok: false, error: 'Akun tidak aktif.' }, { status: 403 });
    }

    const sems = await query<{ semester_id: string; nama_semester: string }>(
      'SELECT semester_id, nama_semester FROM public.semester WHERE semester_id = $1 LIMIT 1',
      [semesterId]
    );
    const schools = await query<{ sekolah_id: string; nama: string }>(
      body.sekolah_id
        ? 'SELECT sekolah_id, nama FROM public.tabel_sekolah WHERE sekolah_id = $1 LIMIT 1'
        : 'SELECT sekolah_id, nama FROM public.tabel_sekolah LIMIT 1',
      body.sekolah_id ? [body.sekolah_id] : []
    );

    const token = signSession({
      id: user.id,
      userid: user.userid,
      nama: user.nama,
      level: user.level,
      ptk_id: user.ptk_id,
      sekolah_id: schools[0]?.sekolah_id ?? '',
      sekolah_nama: schools[0]?.nama ?? 'Sekolah',
      semester_id: sems[0]?.semester_id ?? semesterId,
      nama_semester: sems[0]?.nama_semester ?? semesterId,
    });

    await query('UPDATE public.user_login SET last_logged_in = NOW(), is_logged_in = 1 WHERE id = $1', [user.id]);

    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 12,
    });
    return res;
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
