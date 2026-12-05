'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/AppShell';

interface KoneksiRow {
  id_data: string;
  nama_app: string;
  ip_mpd: string;
  alamat_ip: string;
  key: string;
  npsn: string;
}

export default function KoneksiPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [rows, setRows] = useState<KoneksiRow[]>([]);
  const [form, setForm] = useState({ nama_app: 'Dapodik', ip_mpd: '', alamat_ip: 'http://localhost:5774', key: '', npsn: '69985171' });
  const [msg, setMsg] = useState('');

  const load = async () => {
    const me = await fetch('/api/auth/me');
    if (me.status === 401) return router.push('/login');
    const meData = await me.json();
    setUser(meData.user);

    const res = await fetch('/api/koneksi');
    const data = await res.json();
    if (data.ok) setRows(data.rows || []);
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    const res = await fetch('/api/koneksi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const d = await res.json();
    if (d.ok) {
      setMsg('Koneksi berhasil disimpan.');
      load();
    } else {
      setMsg(d.error || 'Gagal menyimpan');
    }
  };

  const remove = async (id: string) => {
    await fetch(`/api/koneksi?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    load();
  };

  if (!user) return <div className="p-8 text-center text-sm">Memuat...</div>;

  return (
    <AppShell user={user}>
      <h2 className="font-bold text-lg mb-4">Web Service Dapodik</h2>

      <form onSubmit={save} className="bg-white rounded-xl p-5 shadow-sm mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold mb-1">Nama Koneksi</label>
          <input className="w-full border rounded-lg px-3 py-2 text-sm" value={form.nama_app} onChange={(e) => setForm({ ...form, nama_app: e.target.value })} required />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">URL / IP Server Dapodik (atau Tunnel)</label>
          <input className="w-full border rounded-lg px-3 py-2 text-sm" value={form.alamat_ip} onChange={(e) => setForm({ ...form, alamat_ip: e.target.value })} required />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Token / Key</label>
          <input className="w-full border rounded-lg px-3 py-2 text-sm" value={form.key} onChange={(e) => setForm({ ...form, key: e.target.value })} required />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">NPSN Sekolah</label>
          <input className="w-full border rounded-lg px-3 py-2 text-sm" value={form.npsn} onChange={(e) => setForm({ ...form, npsn: e.target.value })} required />
        </div>
        <div className="md:col-span-2 flex items-center justify-between">
          <span className="text-xs text-emerald-700">{msg}</span>
          <button type="submit" className="bg-[#023874] text-white px-4 py-2 rounded-lg text-sm font-semibold">Simpan Koneksi</button>
        </div>
      </form>

      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="text-left p-3">No</th>
              <th className="text-left p-3">Nama Koneksi</th>
              <th className="text-left p-3">Alamat Dapodik</th>
              <th className="text-left p-3">NPSN</th>
              <th className="text-left p-3">Opsi</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.id_data} className="border-b">
                <td className="p-3">{i + 1}</td>
                <td className="p-3">{r.nama_app}</td>
                <td className="p-3 font-mono text-xs">{r.alamat_ip}</td>
                <td className="p-3">{r.npsn}</td>
                <td className="p-3">
                  <button onClick={() => remove(r.id_data)} className="text-xs text-red-600 hover:underline">Hapus</button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={5} className="p-4 text-center text-slate-400">Belum ada koneksi Dapodik.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
