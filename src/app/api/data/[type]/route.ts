import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET(
  _req: Request,
  context: { params: Promise<{ type: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const { type } = await context.params;
  const sem = user.semester_id;

  try {
    switch (type) {
      case 'sekolah': {
        const rows = await query('SELECT * FROM public.tabel_sekolah ORDER BY nama');
        return NextResponse.json({ ok: true, rows });
      }
      case 'pengguna': {
        const rows = await query(
          'SELECT id, userid, nama, email, level, is_active, is_logged_in, last_logged_in, ip_address FROM public.user_login ORDER BY level, nama LIMIT 300'
        );
        return NextResponse.json({ ok: true, rows });
      }
      case 'guru': {
        const rows = await query(
          'SELECT ptk_id, nama, nip, nuptk, jenis_kelamin, jenis_ptk_id FROM public.tabel_ptk WHERE soft_delete = 0 ORDER BY nama LIMIT 300'
        );
        return NextResponse.json({ ok: true, rows });
      }
      case 'siswa': {
        const rows = await query(
          'SELECT peserta_didik_id, nm_siswa, nis, nisn, jenis_kelamin, tempat_lahir, tanggal_lahir, agama FROM public.tabel_siswa ORDER BY nm_siswa LIMIT 500'
        );
        return NextResponse.json({ ok: true, rows });
      }
      case 'kelas': {
        const rows = await query(
          `SELECT k.rombongan_belajar_id, k.nm_kelas, k.tingkat_pendidikan_id, k.jenis_rombel,
                  p.nama AS nama_wali
           FROM public.tabel_kelas k
           LEFT JOIN public.tabel_ptk p ON p.ptk_id = k.ptk_id
           WHERE k.semester_id = $1
           ORDER BY k.tingkat_pendidikan_id, k.nm_kelas`,
          [sem]
        );
        return NextResponse.json({ ok: true, rows });
      }
      case 'mapel': {
        const rows = await query(
          'SELECT mata_pelajaran_id, nm_mapel, nm_ringkas, kelompok FROM public.tabel_mapel ORDER BY urut_rapor NULLS LAST, nm_mapel LIMIT 300'
        );
        return NextResponse.json({ ok: true, rows });
      }
      case 'pembelajaran': {
        const rows = await query(
          `SELECT pb.pembelajaran_id, pb.nama_mata_pelajaran, k.nm_kelas, pb.semester_id
           FROM public.tabel_pembelajaran pb
           LEFT JOIN public.tabel_kelas k ON k.rombongan_belajar_id = pb.rombongan_belajar_id
           WHERE pb.semester_id = $1
           ORDER BY k.nm_kelas, pb.nama_mata_pelajaran
           LIMIT 300`,
          [sem]
        );
        return NextResponse.json({ ok: true, rows });
      }
      case 'nilai': {
        const rows = await query(
          `SELECT n.id_nilai_akhir, s.nm_siswa, s.nisn, m.nm_mapel, n.nilai_peng, n.predikat_peng, n.nilai_ket, n.predikat_ket
           FROM public.tabel_nilaiakhir n
           LEFT JOIN public.tabel_siswa s ON s.peserta_didik_id = n.peserta_didik_id
           LEFT JOIN public.tabel_mapel m ON m.mata_pelajaran_id = n.mata_pelajaran_id
           WHERE n.semester_id = $1
           ORDER BY s.nm_siswa, m.nm_mapel
           LIMIT 500`,
          [sem]
        );
        return NextResponse.json({ ok: true, rows });
      }
      default:
        return NextResponse.json({ ok: false, error: 'Tipe data tidak dikenal' }, { status: 404 });
    }
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
