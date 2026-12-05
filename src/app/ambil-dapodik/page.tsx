'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/AppShell';

export default function AmbilDapodikPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [ip, setIp] = useState('https://dapodik-tunnel.sekolah.sch.id');
  const [key, setKey] = useState('');
  const [npsn, setNpsn] = useState('69985171');
  const [semester, setSemester] = useState('20261');
  const [status, setStatus] = useState('1');
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const me = await fetch('/api/auth/me');
      if (me.status === 401) return router.push('/login');
      const meData = await me.json();
      setUser(meData.user);
      setSemester(meData.user.semester_id || '20261');

      const kon = await fetch('/api/koneksi').then((r) => r.json());
      if (kon.ok && kon.rows?.[0]) {
        setIp(kon.rows[0].alamat_ip || '');
        setKey(kon.rows[0].key || '');
        setNpsn(kon.rows[0].npsn || '69985171');
      }
    })();
  }, [router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('/api/dapodik/ambil', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ip, key, npsn, semester, status }),
      });
      const d = await res.json();
      setResult({ ok: Boolean(d.ok), text: d.ok ? d.message : d.error });
    } catch {
      setResult({ ok: false, text: 'Gagal menghubungi API Ambil Dapodik.' });
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <div className="p-8 text-center text-sm">Memuat...</div>;

  return (
    <AppShell user={user}>
      <h2 className="font-bold text-lg mb-4">Ambil / Sinkron Data Dapodik</h2>
      <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl p-3 mb-4">
        Catatan Vercel: Karena aplikasi berjalan di cloud Vercel, URL Dapodik harus dapat diakses publik (misal IP Publik sekolah atau Cloudflare Tunnel ke port 5774 lokal).
      </div>

      <form onSubmit={submit} className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-2xl">
        <div>
          <label className="block text-sm font-semibold mb-1">URL Dapodik :</label>
          <input className="w-full border rounded-lg px-3 py-2 text-sm" value={ip} onChange={(e) => setIp(e.target.value)} required />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Token / Key :</label>
          <input className="w-full border rounded-lg px-3 py-2 text-sm" value={key} onChange={(e) => setKey(e.target.value)} required />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">NPSN :</label>
          <input className="w-full border rounded-lg px-3 py-2 text-sm" value={npsn} onChange={(e) => setNpsn(e.target.value)} required />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Semester :</label>
          <input className="w-full border rounded-lg px-3 py-2 text-sm bg-slate-50" value={semester} onChange={(e) => setSemester(e.target.value)} required />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Proses :</label>
          <select className="w-full border rounded-lg px-3 py-2 text-sm bg-white" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="1">Tes Koneksi Dapodik</option>
            <option value="2">Ambil Semester Saja</option>
            <option value="3">Ambil Semua Data</option>
          </select>
        </div>

        {result && (
          <div className={`p-3 rounded-lg text-sm ${result.ok ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
            {result.text}
          </div>
        )}

        <button type="submit" disabled={loading} className="bg-[#023874] text-white px-5 py-2 rounded-lg text-sm font-semibold disabled:opacity-60">
          {loading ? 'Memproses...' : 'Proses'}
        </button>
      </form>
    </AppShell>
  );
}
