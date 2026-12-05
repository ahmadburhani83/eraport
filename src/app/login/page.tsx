'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface SchoolItem {
  sekolah_id: string;
  nama: string;
}

interface SemesterItem {
  semester_id: string;
  nama_semester: string;
}

export default function LoginPage() {
  const router = useRouter();
  const [schools, setSchools] = useState<SchoolItem[]>([]);
  const [semesters, setSemesters] = useState<SemesterItem[]>([]);
  const [userid, setUserid] = useState('');
  const [password, setPassword] = useState('');
  const [sekolahId, setSekolahId] = useState('');
  const [semesterId, setSemesterId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/auth/login')
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) {
          setSchools(d.schools || []);
          setSemesters(d.semesters || []);
          if (d.schools?.[0]) setSekolahId(d.schools[0].sekolah_id);
          if (d.semesters?.[0]) setSemesterId(d.semesters[0].semester_id);
        }
      })
      .catch(() => {});
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userid, password, sekolah_id: sekolahId, semester_id: semesterId }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Login gagal');
      } else {
        router.push('/dashboard');
      }
    } catch {
      setError('Gagal terhubung ke server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5 bg-gradient-to-br from-[#023874] via-[#0072cf] to-[#0fb9f8]">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="bg-[#023874] text-white text-center py-6 px-4">
          <h1 className="text-xl font-bold">e-Rapor SMP</h1>
          <p className="text-xs text-sky-200 mt-1">Silahkan Masuk Untuk Memulai Aplikasi</p>
        </div>

        <form onSubmit={submit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold mb-1">Username</label>
            <input
              type="text"
              value={userid}
              onChange={(e) => setUserid(e.target.value)}
              placeholder="Isi dengan pengguna"
              required
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0072cf]"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Ketikkan Kata Sandi"
              required
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0072cf]"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Sekolah</label>
            <select
              value={sekolahId}
              onChange={(e) => setSekolahId(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            >
              {schools.map((s) => (
                <option key={s.sekolah_id} value={s.sekolah_id}>{s.nama}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Semester</label>
            <select
              value={semesterId}
              onChange={(e) => setSemesterId(e.target.value)}
              required
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="">Pilih Semester</option>
              {semesters.map((s) => (
                <option key={s.semester_id} value={s.semester_id}>{s.nama_semester}</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#023874] hover:bg-[#0759b6] text-white font-semibold py-2.5 rounded-lg text-sm transition disabled:opacity-60"
          >
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <div className="bg-slate-50 border-t border-slate-200 text-center py-2.5 text-xs text-slate-500">
          Aplikasi e-Rapor SMP | Vercel + Supabase PostgreSQL
        </div>
      </div>
    </div>
  );
}
