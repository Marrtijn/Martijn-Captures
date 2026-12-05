import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { youtubeId, fmtDate } from '@/lib/format';

export default async function Video({ params: p }) {
  const params = await p;
  if (!/^\d+$/.test(params.id)) notFound();
  const { supabase } = await getSession();
  const { data: v } = await supabase.from('videos').select('*').eq('id', params.id).maybeSingle();
  if (!v) notFound();
  const id = youtubeId(v.youtube_url);
  return (
    <main className="wrap"><div className="article fade" style={{ maxWidth: 900 }}>
      <Link href="/videos" style={{ fontWeight: 600 }}>← Alle video’s</Link>
      <h1>{v.title}</h1><span className="meta">{fmtDate(v.created_at)}</span>
      {id ? <div className="embed"><iframe src={`https://www.youtube-nocookie.com/embed/${id}`} title={v.title} allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen loading="lazy" /></div> : <div className="card">Deze video kan niet worden getoond.</div>}
      {v.description && <p className="body">{v.description}</p>}
    </div></main>
  );
}
