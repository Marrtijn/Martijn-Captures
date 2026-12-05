'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function AuthButtons({ user, isAdmin }) {
  const router = useRouter();
  async function logout() {
    await createClient().auth.signOut();
    router.push('/'); router.refresh();
  }
  if (!user) return <Link href="/login" className="btn light">Inloggen</Link>;
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
      {isAdmin && <Link href="/admin" className="btn blue">Dashboard</Link>}
      <span className="userchip"><i>{user.name.charAt(0).toUpperCase()}</i>{user.name}</span>
      <button type="button" className="btn ghost" onClick={logout}>Uitloggen</button>
    </div>
  );
}
