'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AppShell } from '@/components/AppShell';

interface DashboardData {
  user: {
    userid: string;
    nama: string;
    level: string;
    sekolah_nama: string;
    nama_semester: string;
  };
  stats: {
    pengguna: number;
    online: number;
    guru: number;
    siswa: number;
    kelas: number;
    pembelajaran: number;
    nilai: number;
    koneksiDone: boolean;
  };
}

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetch('/api/dashboard')
      .then((r) => {
        if (r.status === 401) {
          router.push('/login');
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.ok) setData(d);
      });
  }, [router]);

  if (!data) {
    return <div className="p-8 text-center text-sm text-slate-500">Memuat dashboard...</div>;
  }

  const { user, stats } = data;
  const cards = [
    { label: 'Pengguna', value: stats.pengguna },
    { label: 'Online', value: stats.online },
    { label: 'Guru & KS', value: stats.guru },
    { label: 'Siswa', value: stats.siswa },
    { label: 'Rombel', value: stats.kelas },
    { label: 'Pembelajaran', value: stats.pembelajaran },
  ];

  return (
    <AppShell user={user}>
      <div className="bg-white rounded-xl p-5 shadow-sm mb-6">
        <h2 className="font-bold text-lg">Selamat Datang di Halaman {user.level}, Aplikasi e-Rapor SMP</h2>
        <p className="text-sm text-slate-600 mt-1">
          Login sebagai <strong>{user.level}</strong> pada <strong>{user.sekolah_nama}</strong> ({user.nama_semester}).
        </p>
      </div>

      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Rekap Data</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-[#0072cf]">
            <div className="text-xs text-slate-500">{c.label}</div>
            <div className="text-2xl font-bold mt-1">{c.value}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 font-bold text-sm">
          Ringkasan Integrasi &amp; Penilaian
        </div>
        <div className="p-5 flex flex-wrap gap-3 items-center justify-between text-sm">
          <div>
            Total Nilai Akhir Semester Ini: <strong className="text-[#0072cf]">{stats.nilai}</strong> baris
          </div>
          <div className="flex gap-2">
            <Link href="/ambil-dapodik" className="px-4 py-2 rounded-lg bg-[#023874] text-white text-xs font-semibold">
              Ambil Data Dapodik
            </Link>
            <Link href="/kirim-dapodik" className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold">
              Kirim Nilai ke Dapodik
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
