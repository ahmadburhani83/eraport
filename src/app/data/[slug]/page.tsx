'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AppShell } from '@/components/AppShell';

const TITLES: Record<string, string> = {
  pengguna: 'Data Pengguna',
  sekolah: 'Data Sekolah',
  guru: 'Data Guru / PTK',
  siswa: 'Data Siswa',
  kelas: 'Data Kelas / Rombel',
  mapel: 'Data Mata Pelajaran',
  pembelajaran: 'Data Pembelajaran',
  nilai: 'Data Nilai Akhir',
};

export default function DynamicDataPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || 'siswa';
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    (async () => {
      const me = await fetch('/api/auth/me');
      if (me.status === 401) return router.push('/login');
      const meData = await me.json();
      setUser(meData.user);

      const d = await fetch(`/api/data/${slug}`).then((r) => r.json());
      if (d.ok) setRows(d.rows || []);
    })();
  }, [slug, router]);

  if (!user) return <div className="p-8 text-center text-sm">Memuat...</div>;

  const filtered = rows.filter((r) =>
    !search || JSON.stringify(r).toLowerCase().includes(search.toLowerCase())
  );
  const cols = filtered[0] ? Object.keys(filtered[0]) : [];

  return (
    <AppShell user={user}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="font-bold text-lg">{TITLES[slug] || `Data ${slug}`}</h2>
        <input
          type="search"
          placeholder="Cari data..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm bg-white"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-xs sm:text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="text-left p-3">No</th>
              {cols.map((c) => (
                <th key={c} className="text-left p-3 whitespace-nowrap">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.slice(0, 100).map((r, i) => (
              <tr key={i} className="border-b hover:bg-slate-50">
                <td className="p-3">{i + 1}</td>
                {cols.map((c) => (
                  <td key={c} className="p-3 max-w-xs truncate">{String(r[c] ?? '-')}</td>
                ))}
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={Math.max(cols.length + 1, 2)} className="p-6 text-center text-slate-400">Tidak ada data.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
