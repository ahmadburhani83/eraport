import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'e-Rapor SMP | Vercel + Supabase',
  description: 'Aplikasi e-Rapor SMP berbasis Next.js, Vercel, dan Supabase PostgreSQL',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
