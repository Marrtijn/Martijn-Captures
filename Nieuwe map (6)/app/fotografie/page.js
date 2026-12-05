import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { PHOTO_CATS } from '@/lib/format';
import Gallery from '@/components/Gallery';

export const metadata = { title: 'Fotografie' };

export default async function Photography({ searchParams: sp }) {
  const searchParams = await sp;
  const { supabase } = await getSession();
  const cat = searchParams?.cat || '';
  let q = supabase.from('photos').select('*').order('created_at', { ascending: false }).limit(120);
  if (cat) q = q.eq('category', cat);
  const { data } = await q;
  return (
    <main className="wrap"><div className="col" style={{ gap: 24 }}>
      <div className="page-title"><span className="kicker">Portfolio</span><h1>Fotografie door Martijn</h1><p>Klik op een foto om hem groot te bekijken.</p></div>
      <div className="pills" role="group" aria-label="Filter foto’s">
        <Link href="/fotografie" className={'pill' + (!cat ? ' on' : '')}>Alles</Link>
        {PHOTO_CATS.map((c) => <Link key={c} href={'/fotografie?cat=' + c} className={'pill' + (cat === c ? ' on' : '')}>{c}</Link>)}
      </div>
      {(data || []).length ? <Gallery photos={data} /> : <div className="card" style={{ textAlign: 'center', color: 'var(--mut)' }}>Nog geen foto’s in deze categorie.</div>}
    </div></main>
  );
}
