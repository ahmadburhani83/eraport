'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/AppShell';

interface MapelRekap {
  mata_pelajaran_id: number;
  nm_mapel: string;
  jumlah_nilai: string;
}

export default function KirimDapodikPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [rekap, setRekap] = useState<MapelRekap[]>([]);
  const [ip, setIp] = useState('');
  const [key, setKey] = useState('');
  const [npsn, setNpsn] = useState('69985171');
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const me = await fetch('/api/auth/me');
      if (me.status === 401) return router.push('/login');
      const meData = await me.json();
      setUser(meData.user);

      const d = await fetch('/api/dapodik/kirim-nilai').then((r) => r.json());
      if (d.ok) {
        setRekap(d.rekapMapel || []);
        if (d.koneksi) {
          setIp(d.koneksi.alamat_ip || '');
          setKey(d.koneksi.key || '');
          setNpsn(d.koneksi.npsn || '69985171');
        }
      }
    })();
  }, [router]);

  const send = async (dryRun: boolean) => {
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('/api/dapodik/kirim-nilai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ip, key, npsn, semester: user.semester_id, dryRun }),
      });
      const d = await res.json();
      setResult({ ok: Boolean(d.ok), text: d.ok ? d.message : d.error });
    } catch {
      setResult({ ok: false, text: 'Gagal menghubungi API Kirim Nilai.' });
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <div className="p-8 text-center text-sm">Memuat...</div>;

  return (
    <AppShell user={user}>
      <h2 className="font-bold text-lg mb-4">Kirim Nilai Ke Dapodik ({user.nama_semester})</h2>

      <div className="bg-white rounded-xl p-5 shadow-sm mb-6 space-y-3 max-w-2xl">
        <div>
          <label className="block text-xs font-semibold mb-1">URL Dapodik</label>
          <input className="w-full border rounded-lg px-3 py-2 text-sm" value={ip} onChange={(e) => setIp(e.target.value)} placeholder="https://dapodik-tunnel.sekolah.sch.id" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Token / Key</label>
            <input className="w-full border rounded-lg px-3 py-2 text-sm" value={key} onChange={(e) => setKey(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">NPSN</label>
            <input className="w-full border rounded-lg px-3 py-2 text-sm" value={npsn} onChange={(e) => setNpsn(e.target.value)} />
          </div>
        </div>

        {result && (
          <div className={`p-3 rounded-lg text-sm ${result.ok ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
            {result.text}
          </div>
        )}

        <div className="flex gap-2 pt-1">
          <button type="button" disabled={loading} onClick={() => send(true)} className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold">
            Cek Jumlah Nilai Siap Kirim
          </button>
          <button type="button" disabled={loading} onClick={() => send(false)} className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold disabled:opacity-60">
            {loading ? 'Mengirim...' : 'Kirim Nilai ke Dapodik'}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        <div className="px-4 py-3 border-b font-bold text-sm">Rekap Nilai Akhir Tersedia Per Mata Pelajaran</div>
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="text-left p-3">No</th>
              <th className="text-left p-3">Mata Pelajaran</th>
              <th className="text-left p-3">Jumlah Baris Nilai</th>
            </tr>
          </thead>
          <tbody>
            {rekap.map((r, i) => (
              <tr key={r.mata_pelajaran_id} className="border-b">
                <td className="p-3">{i + 1}</td>
                <td className="p-3">{r.nm_mapel}</td>
                <td className="p-3 font-semibold">{r.jumlah_nilai}</td>
              </tr>
            ))}
            {rekap.length === 0 && (
              <tr><td colSpan={3} className="p-4 text-center text-slate-400">Belum ada data nilai akhir pada semester ini.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
