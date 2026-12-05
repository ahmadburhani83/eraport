'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Network,
  CloudDownload,
  CloudUpload,
  Users,
  School,
  UserCheck,
  GraduationCap,
  DoorOpen,
  BookOpen,
  ClipboardList,
  Award,
  LogOut,
  Menu,
} from 'lucide-react';

interface UserInfo {
  userid: string;
  nama: string;
  level: string;
  sekolah_nama: string;
  nama_semester: string;
}

export function AppShell({ user, children }: { user: UserInfo; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const level = user.level || 'Admin';
  const isAdmin = level.toLowerCase().includes('admin');
  const isWali = level.toLowerCase().includes('wali');

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  const navItem = (href: string, label: string, Icon: React.ComponentType<{ className?: string }>) => {
    const active = pathname === href;
    return (
      <Link
        key={href}
        href={href}
        onClick={() => setOpen(false)}
        className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition ${
          active
            ? 'bg-[#0759b6] text-[#f5ff70] border-l-4 border-[#bce0fa]'
            : 'text-white hover:bg-[#0759b6]/70 hover:text-[#f5ff70]'
        }`}
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span>{label}</span>
      </Link>
    );
  };

  return (
    <div className="min-h-screen flex">
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#023874] text-white flex flex-col transition-transform ${
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-4 flex items-center gap-2.5 smp-gradient-header border-b border-white/10">
          <School className="w-6 h-6 text-white" />
          <span className="font-bold text-lg text-[#e7e9ec]">e-Rapor SMP</span>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItem('/dashboard', 'Dashboard', LayoutDashboard)}

          {isAdmin ? (
            <>
              <div className="px-3 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#b8f1ff]">
                Integrasi Dapodik
              </div>
              {navItem('/koneksi', 'Web Service Dapodik', Network)}
              {navItem('/ambil-dapodik', 'Ambil Data Dapodik', CloudDownload)}
              {navItem('/kirim-dapodik', 'Kirim Nilai ke Dapodik', CloudUpload)}

              <div className="px-3 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#b8f1ff]">
                Data Referensi &amp; Nilai
              </div>
              {navItem('/data/pengguna', 'Data Pengguna', Users)}
              {navItem('/data/sekolah', 'Data Sekolah', School)}
              {navItem('/data/guru', 'Data Guru', UserCheck)}
              {navItem('/data/siswa', 'Data Siswa', GraduationCap)}
              {navItem('/data/kelas', 'Data Kelas', DoorOpen)}
              {navItem('/data/mapel', 'Data Mata Pelajaran', BookOpen)}
              {navItem('/data/pembelajaran', 'Data Pembelajaran', ClipboardList)}
              {navItem('/data/nilai', 'Data Nilai Akhir', Award)}
            </>
          ) : isWali ? (
            <>
              <div className="px-3 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#b8f1ff]">
                Menu Wali Kelas
              </div>
              {navItem('/data/kelas', 'Rombel Binaan', DoorOpen)}
              {navItem('/data/siswa', 'Data Siswa', GraduationCap)}
              {navItem('/data/nilai', 'Cek Nilai Rapor', Award)}
            </>
          ) : (
            <>
              <div className="px-3 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#b8f1ff]">
                Menu Guru Mapel
              </div>
              {navItem('/data/pembelajaran', 'Kelas Mengajar', ClipboardList)}
              {navItem('/data/siswa', 'Daftar Siswa', GraduationCap)}
              {navItem('/data/nilai', 'Nilai Akhir', Award)}
            </>
          )}

          <div className="pt-4">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-amber-300 hover:bg-white/10"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar</span>
            </button>
          </div>
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setOpen(!open)} className="lg:hidden p-1.5 rounded border border-slate-300">
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-semibold text-sm sm:text-base text-[#023874]">
              e-Rapor | Jenjang : SMP | {user.nama_semester}
            </span>
          </div>
          <div className="text-right leading-tight">
            <div className="font-semibold text-sm">{user.nama}</div>
            <div className="text-xs text-slate-500">{level}</div>
          </div>
        </header>

        <main className="flex-1 p-6">{children}</main>

        <footer className="bg-white border-t border-slate-200 px-6 py-3 text-xs text-slate-500 flex justify-between">
          <span>e-Rapor SMP (Next.js + Vercel + Supabase PostgreSQL)</span>
          <span>{user.sekolah_nama}</span>
        </footer>
      </div>
    </div>
  );
}
