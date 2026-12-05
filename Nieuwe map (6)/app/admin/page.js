import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import AdminPanel from '@/components/AdminPanel';

export const metadata = { title: 'Dashboard', robots: { index: false } };

export default async function Admin() {
  const { user, isAdmin } = await getSession();
  if (!user) redirect('/login');
  if (!isAdmin) redirect('/');
  return <main className="wrap"><AdminPanel name={user.name} /></main>;
}
