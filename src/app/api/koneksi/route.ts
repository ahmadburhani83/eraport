import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  try {
    const rows = await query('SELECT * FROM tambah.koneksi ORDER BY nama_app');
    return NextResponse.json({ ok: true, rows });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  try {
    const body = (await req.json()) as {
      nama_app?: string;
      ip_mpd?: string;
      alamat_ip?: string;
      key?: string;
      port?: string;
      npsn?: string;
    };

    if (!body.alamat_ip || !body.key || !body.npsn) {
      return NextResponse.json({ ok: false, error: 'URL/IP Dapodik, Key, dan NPSN wajib diisi.' }, { status: 400 });
    }

    await query(
      'INSERT INTO tambah.koneksi (nama_app, ip_mpd, alamat_ip, key, port, npsn) VALUES ($1, $2, $3, $4, $5, $6)',
      [
        body.nama_app || 'Dapodik',
        body.ip_mpd || '',
        body.alamat_ip.replace(/\/+$/, ''),
        body.key,
        body.port || '5774',
        body.npsn,
      ]
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ ok: false, error: 'id wajib diisi' }, { status: 400 });

  await query('DELETE FROM tambah.koneksi WHERE id_data = $1', [id]);
  return NextResponse.json({ ok: true });
}
