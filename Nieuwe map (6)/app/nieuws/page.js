import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { CATEGORIES } from '@/lib/format';
import ArticleRow from '@/components/ArticleRow';

export const metadata = { title: 'Nieuws' };

export default async function News({ searchParams: sp }) {
  const searchParams = await sp;
  const { supabase } = await getSession();
  const q = (searchParams?.q || '').trim().slice(0, 80);
  const cat = searchParams?.cat || '';
  let query = supabase.from('articles').select('id,title,category,intro,image_url,author,created_at').order('created_at', { ascending: false }).limit(60);
  if (cat) query = query.eq('category', cat);
  if (q) { const s = q.replace(/[%,()]/g, ' '); query = query.or(`title.ilike.%${s}%,intro.ilike.%${s}%,body.ilike.%${s}%`); }
  const { data } = await query;
  const href = (c) => '/nieuws?' + new URLSearchParams({ ...(c ? { cat: c } : {}), ...(q ? { q } : {}) }).toString();
  return (
    <main className="wrap"><div className="col" style={{ maxWidth: 960, margin: '0 auto', gap: 22 }}>
      <div className="page-title"><h1>Nieuws</h1><p>Al het nieuws van Martijn Captures. Zoek of filter op categorie.</p></div>
      <form action="/nieuws" role="search" style={{ display: 'flex', gap: 8 }}>
        {cat && <input type="hidden" name="cat" value={cat} />}
        <label htmlFor="q" style={{ position: 'absolute', left: -9999 }}>Zoeken in nieuws</label>
        <input id="q" name="q" type="search" defaultValue={q} placeholder="Zoek op een woord, bijvoorbeeld: verkeer" style={{ height: 52 }} />
        <button className="btn" style={{ height: 52 }}>Zoeken</button>
      </form>
      <div className="pills" role="group" aria-label="Filter op categorie">
        <Link href={href('')} className={'pill' + (!cat ? ' on' : '')}>Alles</Link>
        {CATEGORIES.map((c) => <Link key={c} href={href(c)} className={'pill' + (cat === c ? ' on' : '')}>{c}</Link>)}
      </div>
      <span className="meta" role="status">{(data || []).length} berichten</span>
      <div>{(data || []).map((a) => <ArticleRow key={a.id} a={a} />)}</div>
      {!(data || []).length && <div className="card" style={{ textAlign: 'center', color: 'var(--mut)' }}>Geen berichten gevonden. <Link href="/nieuws">Toon alles</Link></div>}
    </div></main>
  );
}
