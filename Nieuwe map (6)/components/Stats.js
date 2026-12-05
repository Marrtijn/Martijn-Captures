'use client';
import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function Stats() {
  const sb = useMemo(() => createClient(), []);
  const [s, setS] = useState(null);
  useEffect(() => {
    (async () => {
      const count = async (t, f) => { let q = sb.from(t).select('*', { count: 'exact', head: true }); if (f) q = f(q); return (await q).count || 0; };
      const [articles, comments, pending, reports, events, tips, top] = await Promise.all([
        count('articles'), count('comments', (q) => q.eq('approved', true)), count('comments', (q) => q.eq('approved', false)),
        count('reports'), count('events'), count('tips', (q) => q.eq('handled', false)),
        sb.from('articles').select('id,title,views').order('views', { ascending: false }).limit(5),
      ]);
      const views = (await sb.from('articles').select('views')).data || [];
      setS({ articles, comments, pending, reports, events, tips, views: views.reduce((n, r) => n + (r.views || 0), 0), top: top.data || [] });
    })();
  }, [sb]);
  if (!s) return <p className="meta">Laden…</p>;
  const items = [['Artikelen', s.articles], ['Totaal gelezen', s.views], ['Reacties', s.comments], ['Reacties te beoordelen', s.pending], ['Nieuwe berichten', s.tips], ['112-meldingen', s.reports], ['Evenementen', s.events]];
  return (
    <div className="col" style={{ gap: 24 }}>
      <div className="stats">{items.map(([l, v]) => <div className="card" key={l}><span className="meta">{l}</span><b>{v}</b></div>)}</div>
      <section className="card"><h2 style={{ fontSize: 22, marginBottom: 8 }}>Meest gelezen artikelen</h2>
        {s.top.map((a) => <div className="arow" key={a.id}><b>{a.title}</b><span className="badge bl">{a.views} keer gelezen</span></div>)}
        {!s.top.length && <p className="meta">Nog geen artikelen.</p>}
      </section>
    </div>
  );
}
