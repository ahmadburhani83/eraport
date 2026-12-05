import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  try {
    const sem = user.semester_id;
    const [u, online, guru, siswa, kelas, pemb, nilai, koneksi] = await Promise.all([
      query<{ c: string }>('SELECT COUNT(*)::text AS c FROM public.user_login'),
      query<{ c: string }>('SELECT COUNT(*)::text AS c FROM public.user_login WHERE is_logged_in = 1'),
      query<{ c: string }>('SELECT COUNT(*)::text AS c FROM public.tabel_ptk WHERE soft_delete = 0'),
      query<{ c: string }>('SELECT COUNT(*)::text AS c FROM public.tabel_siswa'),
      query<{ c: string }>('SELECT COUNT(*)::text AS c FROM public.tabel_kelas WHERE semester_id = $1', [sem]),
      query<{ c: string }>('SELECT COUNT(*)::text AS c FROM public.tabel_pembelajaran WHERE semester_id = $1', [sem]),
      query<{ c: string }>('SELECT COUNT(*)::text AS c FROM public.tabel_nilaiakhir WHERE semester_id = $1', [sem]),
      query<{ c: string }>('SELECT COUNT(*)::text AS c FROM tambah.koneksi'),
    ]);

    return NextResponse.json({
      ok: true,
      user,
      stats: {
        pengguna: Number(u[0]?.c ?? 0),
        online: Number(online[0]?.c ?? 0),
        guru: Number(guru[0]?.c ?? 0),
        siswa: Number(siswa[0]?.c ?? 0),
        kelas: Number(kelas[0]?.c ?? 0),
        pembelajaran: Number(pemb[0]?.c ?? 0),
        nilai: Number(nilai[0]?.c ?? 0),
        koneksiDone: Number(koneksi[0]?.c ?? 0) > 0,
      },
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
