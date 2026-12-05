# e-Rapor SMP (Next.js + Vercel + GitHub + Supabase)

Aplikasi web **e-Rapor SMP** berbasis **Next.js App Router + TypeScript + PostgreSQL (`pg`)** yang terhubung langsung ke **Supabase** menggunakan skema tabel asli e-Rapor (`public.*`, `tambah.*`, `nilai.*`), termasuk fitur **Ambil / Sinkron Data Dapodik** dan **Kirim Nilai ke Dapodik**.

## 1. Persiapan Database di Supabase
1. Buat project baru di [Supabase](https://supabase.com).
2. Import file dump PostgreSQL asli kamu (`dbraporkemdikbud25_full.sql`) ke database Supabase lewat `psql`:
   ```bash
   psql "postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres" -f dbraporkemdikbud25_full.sql
   ```
   *(Seluruh data sekolah, guru, siswa, rombel, pengguna, dan **nilai** akan langsung masuk ke Supabase.)*

## 2. Push ke GitHub & Deploy ke Vercel
1. Upload folder `erapor-vercel` ini ke repository GitHub baru.
2. Buka [Vercel](https://vercel.com) → **Add New Project** → pilih repo GitHub tersebut.
3. Tambahkan **Environment Variables** di Vercel:
   - `DATABASE_URL` = URI Connection String Supabase (gunakan port `6543` Transaction Pooler atau `5432`)
   - `SESSION_SECRET` = string acak minimal 32 karakter
4. Klik **Deploy**.

## 3. Catatan Koneksi Dapodik (Ambil Data & Kirim Nilai)
Karena Vercel berjalan di cloud publik sedangkan aplikasi **Dapodik** biasanya berjalan di server lokal sekolah (`localhost:5774`), agar tombol **Ambil Data Dapodik** dan **Kirim Nilai ke Dapodik** bisa menjangkau Dapodik sekolah dari Vercel:
- Ekspos port `5774` Dapodik menggunakan **Cloudflare Tunnel** (`cloudflared tunnel --url http://localhost:5774`) atau **IP Publik + Port Forwarding**, lalu masukkan URL HTTPS-nya pada menu **Web Service Dapodik** (`/koneksi`).
