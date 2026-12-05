import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { fmtDate, fmtTime } from '@/lib/format';
import CommentSection from '@/components/CommentSection';

export async function generateMetadata({ params: p }) {
  const params = await p;
  const { supabase } = await getSession();
  const { data } = await supabase.from('articles').select('title,intro,image_url').eq('id', params.id).maybeSingle();
  return data ? { title: data.title, description: data.intro, openGraph: { title: data.title, description: data.intro, images: data.image_url ? [data.image_url] : [] } } : {};
}

export default async function Article({ params: p }) {
  const params = await p;
  if (!/^\d+$/.test(params.id)) notFound();
  const { supabase, user } = await getSession();
  const { data: a } = await supabase.from('articles').select('*').eq('id', params.id).maybeSingle();
  if (!a) notFound();
  await supabase.rpc('increment_views', { p_id: a.id });
  const { data: comments } = await supabase.from('comments').select('*').eq('article_id', a.id).eq('approved', true).order('created_at');
  return (
    <main className="wrap"><article className="article fade">
      <Link href="/nieuws" style={{ fontWeight: 600 }}>← Terug naar nieuws</Link>
      <span className="kicker">{a.category}</span>
      <h1>{a.title}</h1>
      <span className="meta" style={{ fontSize: 15 }}>Door {a.author} · {fmtDate(a.created_at)}, {fmtTime(a.created_at)}</span>
      {a.image_url && <div className="cover"><img src={a.image_url} alt={a.title} /></div>}
      {a.intro && <p className="lead">{a.intro}</p>}
      {a.body && <p className="body">{a.body}</p>}
      <CommentSection articleId={a.id} comments={comments || []} user={user} />
    </article></main>
  );
}
