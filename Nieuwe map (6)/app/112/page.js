import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { fmtDay, fmtTime } from '@/lib/format';

export const metadata = { title: '112-nieuws' };

export default async function Page112({ searchParams: sp }) {
  const searchParams = await sp;
  const { supabase, isAdmin } = await getSession();
  const f = searchParams?.status || '';
  let q = supabase.from('reports').select('*').order('created_at', { ascending: false }).limit(100);
  if (f === 'bevestigd') q = q.eq('verified', true);
  if (f === 'onbevestigd') q = q.eq('verified', false);
  const { data } = await q;
  const groups = [];
  (data || []).forEach((r) => {
    const day = fmtDay(r.created_at);
    let g = groups.find((x) => x.day === day);
    if (!g) { g = { day, items: [] }; groups.push(g); }
    g.items.push(r);
  });
  return (
    <main className="wrap"><div className="col" style={{ maxWidth: 900, margin: '0 auto', gap: 26 }}>
      <div className="page-title">
        <span className="tag" style={{ alignSelf: 'flex-start' }}><span className="dot" />Live</span>
        <h1>112-nieuws</h1><p>Meldingen van brandweer, politie en ambulance uit heel Nederland.</p>
        {isAdmin && <Link href="/admin" className="btn blue" style={{ alignSelf: 'flex-start' }}>Meldingen beheren</Link>}
      </div>
      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 16, padding: '16px 20px', fontSize: 14, color: '#3D4F6C' }}>
        <span style={{ flex: '1 1 260px', display: 'flex', gap: 10, alignItems: 'center' }}><span className="badge ok">Bevestigd</span>Bevestigd door hulpdiensten of ter plaatse gezien</span>
        <span style={{ flex: '1 1 260px', display: 'flex', gap: 10, alignItems: 'center' }}><span className="badge wn">Onbevestigd</span>Nog niet bevestigd, informatie kan veranderen</span>
      </div>
      <div className="pills" role="group" aria-label="Filter meldingen">
        <Link href="/112" className={'pill' + (!f ? ' on' : '')}>Alle</Link>
        <Link href="/112?status=bevestigd" className={'pill' + (f === 'bevestigd' ? ' on' : '')}>Bevestigd</Link>
        <Link href="/112?status=onbevestigd" className={'pill' + (f === 'onbevestigd' ? ' on' : '')}>Onbevestigd</Link>
      </div>
      {groups.map((g) => (
        <section key={g.day} className="col" style={{ gap: 12 }}>
          <h2 style={{ fontFamily: 'Inter', fontSize: 14, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--mut)' }}>{g.day}</h2>
          {g.items.map((r) => (
            <div key={r.id} className="card lift fade" style={{ padding: '18px 20px', display: 'flex', gap: 18, alignItems: 'flex-start' }}>
              <b style={{ fontSize: 18, minWidth: 56 }}>{fmtTime(r.created_at)}</b>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}><span className={'badge ' + (r.verified ? 'ok' : 'wn')}>{r.verified ? 'Bevestigd' : 'Onbevestigd'}</span>{r.place && <span className="meta" style={{ fontSize: 14 }}>{r.place}</span>}</div>
                <h3 style={{ fontSize: 20, lineHeight: 1.3 }}>{r.title}</h3>
                {r.body && <span style={{ color: '#3D4F6C', whiteSpace: 'pre-wrap' }}>{r.body}</span>}
              </div>
            </div>
          ))}
        </section>
      ))}
      {!groups.length && <div className="card" style={{ textAlign: 'center', color: 'var(--mut)' }}>Geen meldingen.</div>}
      <p className="meta">Meldingen worden alleen geplaatst na controle door de redactie. Automatische bronnen worden altijd eerst beoordeeld.</p>
    </div></main>
  );
}
