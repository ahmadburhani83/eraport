import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { postDapodikWs } from '@/lib/dapodik';
import { query } from '@/lib/db';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  try {
    const sem = user.semester_id;
    const [rekapMapel, koneksi] = await Promise.all([
      query<{
        mata_pelajaran_id: number;
        nm_mapel: string;
        jumlah_nilai: string;
      }>(
        `SELECT n.mata_pelajaran_id,
                COALESCE(m.nm_mapel, 'Mapel ' || n.mata_pelajaran_id::text) AS nm_mapel,
                COUNT(*)::text AS jumlah_nilai
         FROM public.tabel_nilaiakhir n
         LEFT JOIN public.tabel_mapel m ON m.mata_pelajaran_id = n.mata_pelajaran_id
         WHERE n.semester_id = $1
         GROUP BY n.mata_pelajaran_id, m.nm_mapel
         ORDER BY nm_mapel`,
        [sem]
      ),
      query<{ alamat_ip: string; port: string; key: string; npsn: string }>(
        'SELECT alamat_ip, port, key, npsn FROM tambah.koneksi LIMIT 1'
      ),
    ]);

    return NextResponse.json({ ok: true, rekapMapel, koneksi: koneksi[0] ?? null });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  try {
    const body = (await req.json()) as {
      ip?: string;
      key?: string;
      npsn?: string;
      semester?: string;
      dryRun?: boolean;
    };

    const baseUrl = (body.ip ?? '').trim().replace(/\/+$/, '');
    const token = (body.key ?? '').trim();
    const npsn = (body.npsn ?? '').trim();
    const semesterId = (body.semester ?? user.semester_id).trim();

    const nilaiRows = await query(
      `SELECT n.id_nilai_akhir, n.anggota_rombel_id, n.peserta_didik_id, n.mata_pelajaran_id,
              n.semester_id, n.nilai_peng, n.predikat_peng, n.nilai_ket, n.predikat_ket
       FROM public.tabel_nilaiakhir n
       WHERE n.semester_id = $1
       ORDER BY n.mata_pelajaran_id
       LIMIT 500`,
      [semesterId]
    );

    if (body.dryRun) {
      return NextResponse.json({
        ok: true,
        message: `Preview siap kirim: ${nilaiRows.length} baris nilai semester ${semesterId}.`,
        count: nilaiRows.length,
        sample: nilaiRows.slice(0, 5),
      });
    }

    if (!baseUrl || !token || !npsn) {
      return NextResponse.json({ ok: false, error: 'URL Dapodik, Token/Key, dan NPSN wajib diisi.' }, { status: 400 });
    }

    const res = await postDapodikWs(baseUrl, 'postNilaiRapor', token, {
      npsn,
      semester_id: semesterId,
      rows: nilaiRows,
    });

    if (!res.ok) {
      return NextResponse.json({
        ok: false,
        error: res.error || 'Gagal mengirim nilai ke Web Service Dapodik.',
        detail: res.body,
      }, { status: 502 });
    }

    return NextResponse.json({
      ok: true,
      message: `Berhasil mengirim ${nilaiRows.length} data nilai semester ${semesterId} ke Dapodik.`,
      response: res.body,
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
