import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { youtubeId, timeAgo } from '@/lib/format';

export const metadata = { title: 'Video’s' };

export default async function Videos() {
  const { supabase } = await getSession();
  const { data } = await supabase.from('videos').select('*').order('created_at', { ascending: false }).limit(60);
  const list = data || [];
  const thumb = (v) => youtubeId(v.youtube_url) ? `https://i.ytimg.com/vi/${youtubeId(v.youtube_url)}/hqdefault.jpg` : null;
  const Play = () => <span className="play"><svg width="22" height="22" viewBox="0 0 24 24" fill="#0B1B33" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg></span>;
  const [f, ...rest] = list;
  return (
    <main className="wrap"><div className="col" style={{ gap: 28 }}>
      <div className="page-title"><h1>Video’s</h1><p>Videoreportages en producties van Martijn Captures.</p></div>
      {f && (
        <Link href={'/videos/' + f.id} className="lift" style={{ background: 'var(--navy)', color: '#fff', borderRadius: 18, overflow: 'hidden', display: 'flex', flexWrap: 'wrap' }}>
          <div className="vthumb" style={{ flex: '999 1 520px', height: 380, borderRadius: 0 }}>{thumb(f) && <img src={thumb(f)} alt="" />}<Play /></div>
          <div style={{ flex: '1 1 300px', padding: 32, display: 'flex', flexDirection: 'column', gap: 12, justifyContent: 'center' }}>
            <span className="kicker" style={{ color: 'var(--sky)' }}>Uitgelichte productie</span>
            <h2 style={{ fontSize: 32, lineHeight: 1.15 }}>{f.title}</h2><span style={{ color: '#C9D4E6' }}>{timeAgo(f.created_at)}</span>
          </div>
        </Link>
      )}
      <div className="grid3">
        {rest.map((v) => (
          <Link key={v.id} href={'/videos/' + v.id} className="vcard lift fade"><div className="vthumb">{thumb(v) && <img src={thumb(v)} alt="" loading="lazy" />}<Play /></div><h3>{v.title}</h3><span className="meta">{timeAgo(v.created_at)}</span></Link>
        ))}
      </div>
      {!list.length && <div className="card" style={{ textAlign: 'center', color: 'var(--mut)' }}>Nog geen video’s.</div>}
    </div></main>
  );
}
