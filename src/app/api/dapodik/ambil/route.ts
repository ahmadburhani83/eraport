import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { callDapodikWs } from '@/lib/dapodik';
import { query } from '@/lib/db';

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  try {
    const body = (await req.json()) as {
      ip?: string;
      key?: string;
      npsn?: string;
      semester?: string;
      status?: string; // '1' = test, '2' = semester, '3' = all
    };

    const baseUrl = (body.ip ?? '').trim().replace(/\/+$/, '');
    const token = (body.key ?? '').trim();
    const npsn = (body.npsn ?? '').trim();
    const semesterId = (body.semester ?? user.semester_id).trim();
    const mode = body.status ?? '1';

    if (!baseUrl || !token || !npsn) {
      return NextResponse.json({ ok: false, error: 'URL Dapodik, Token/Key, dan NPSN wajib diisi.' }, { status: 400 });
    }

    if (mode === '1') {
      const test = await callDapodikWs(baseUrl, 'getSekolah', token, npsn);
      if (!test.ok) return NextResponse.json({ ok: false, error: test.error }, { status: 502 });
      return NextResponse.json({
        ok: true,
        message: 'Tes Koneksi Dapodik berhasil.',
        preview: test.rows?.slice(0, 1) ?? [],
      });
    }

    const summary: string[] = [];

    const sekRes = await callDapodikWs<Record<string, unknown>>(baseUrl, 'getSekolah', token, npsn);
    if (!sekRes.ok) return NextResponse.json({ ok: false, error: sekRes.error }, { status: 502 });

    const s = sekRes.rows?.[0];
    if (s && s.sekolah_id) {
      await query(
        `UPDATE public.tabel_sekolah
         SET nama = COALESCE($2, nama),
             alamat = COALESCE($3, alamat),
             email = COALESCE($4, email),
             website = COALESCE($5, website)
         WHERE sekolah_id = $1`,
        [String(s.sekolah_id), s.nama ?? null, s.alamat_jalan ?? null, s.email ?? null, s.website ?? null]
      );
      summary.push('Sekolah disinkronkan');
    }

    if (mode === '3') {
      const gtkRes = await callDapodikWs<Record<string, unknown>>(baseUrl, 'getGtk', token, npsn, semesterId);
      if (gtkRes.ok && gtkRes.rows) {
        let countGtk = 0;
        for (const g of gtkRes.rows) {
          if (!g.ptk_id) continue;
          await query(
            `UPDATE public.tabel_ptk SET nama = $2, nip = COALESCE($3, nip), nuptk = COALESCE($4, nuptk) WHERE ptk_id = $1`,
            [String(g.ptk_id), String(g.nama ?? '-'), g.nip ?? null, g.nuptk ?? null]
          );
          countGtk++;
        }
        summary.push(`PTK diproses: ${countGtk}`);
      }

      const pdRes = await callDapodikWs<Record<string, unknown>>(baseUrl, 'getPesertaDidik', token, npsn, semesterId);
      if (pdRes.ok && pdRes.rows) {
        let countPd = 0;
        for (const pd of pdRes.rows) {
          if (!pd.peserta_didik_id) continue;
          await query(
            `UPDATE public.tabel_siswa SET nm_siswa = $2, nisn = COALESCE($3, nisn) WHERE peserta_didik_id = $1`,
            [String(pd.peserta_didik_id), String(pd.nama ?? '-'), pd.nisn ?? null]
          );
          countPd++;
        }
        summary.push(`Peserta Didik diproses: ${countPd}`);
      }

      const rombelRes = await callDapodikWs<Record<string, unknown>>(baseUrl, 'getRombonganBelajar', token, npsn, semesterId);
      if (rombelRes.ok && rombelRes.rows) {
        summary.push(`Rombel ditemukan di Dapodik: ${rombelRes.rows.length}`);
      }
    }

    return NextResponse.json({
      ok: true,
      message: summary.length ? summary.join(' | ') : 'Sinkronisasi selesai.',
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
