import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { fmtTime, fmtDay, dayParts } from '@/lib/format';

export const metadata = { title: 'Agenda' };
const tz = 'Europe/Amsterdam';
const ymd = (d) => new Intl.DateTimeFormat('sv-SE', { timeZone: tz }).format(new Date(d)); // YYYY-MM-DD

export default async function Agenda({ searchParams: sp }) {
  const searchParams = await sp;
  const { supabase, isAdmin } = await getSession();
  const today = ymd(new Date());
  const m = /^\d{4}-\d{2}$/.test(searchParams?.m || '') ? searchParams.m : today.slice(0, 7);
  const [Y, M] = m.split('-').map(Number);
  const first = new Date(Date.UTC(Y, M - 1, 1));
  const days = new Date(Date.UTC(Y, M, 0)).getUTCDate();
  const offset = (first.getUTCDay() + 6) % 7; // maandag eerst
  const from = new Date(Date.UTC(Y, M - 1, 1) - 3600 * 1000 * 12).toISOString();
  const to = new Date(Date.UTC(Y, M, 1) + 3600 * 1000 * 12).toISOString();
  const [{ data: monthEv }, { data: upcoming }] = await Promise.all([
    supabase.from('events').select('*').gte('starts_at', from).lt('starts_at', to).order('starts_at'),
    supabase.from('events').select('*').gte('starts_at', new Date().toISOString()).order('starts_at').limit(12),
  ]);
  const byDay = {};
  (monthEv || []).forEach((e) => { const k = ymd(e.starts_at); (byDay[k] = byDay[k] || []).push(e); });
  const sel = /^\d{4}-\d{2}-\d{2}$/.test(searchParams?.d || '') && searchParams.d.startsWith(m) ? searchParams.d : (today.startsWith(m) ? today : m + '-01');
  const shift = (n) => { const d = new Date(Date.UTC(Y, M - 1 + n, 1)); return d.toISOString().slice(0, 7); };
  const title = new Intl.DateTimeFormat('nl-NL', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(first);
  return (
    <main className="wrap"><div className="col" style={{ gap: 28 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="page-title" style={{ margin: 0 }}><h1>Agenda</h1><p>Evenementen in de buurt.</p></div>
        {isAdmin && <Link href="/admin" className="btn blue">Evenementen beheren</Link>}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start' }}>
        <section className="card col" style={{ flex: '999 1 460px', minWidth: 0, gap: 14 }} aria-labelledby="maand">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Link href={'/agenda?m=' + shift(-1)} className="btn line sm" aria-label="Vorige maand">←</Link>
            <h2 id="maand" style={{ fontSize: 24, textTransform: 'capitalize' }}>{title}</h2>
            <Link href={'/agenda?m=' + shift(1)} className="btn line sm" aria-label="Volgende maand">→</Link>
          </div>
          <div className="cal">
            {['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo'].map((d) => <span key={d} className="h">{d}</span>)}
            {Array.from({ length: offset }).map((_, i) => <span key={'o' + i} />)}
            {Array.from({ length: days }).map((_, i) => {
              const key = m + '-' + String(i + 1).padStart(2, '0');
              const has = !!byDay[key];
              return <Link key={key} href={`/agenda?m=${m}&d=${key}`} className={(has ? 'has ' : '') + (key === sel ? 'sel' : '')} aria-label={`${i + 1} ${title}${has ? ', met evenement' : ''}`}>{i + 1}</Link>;
            })}
          </div>
          <span className="meta" style={{ display: 'flex', gap: 8, alignItems: 'center' }}><span style={{ width: 14, height: 14, borderRadius: 4, background: '#EAF0FC', border: '1px solid #BFD0F5' }} />Dag met evenement</span>
        </section>
        <section className="dark" style={{ flex: '1 1 320px', minWidth: 0 }} aria-labelledby="dag">
          <h2 id="dag" style={{ fontSize: 24, textTransform: 'capitalize' }}>{fmtDay(sel + 'T12:00:00')}</h2>
          {(byDay[sel] || []).map((e) => (
            <div className="in" key={e.id}><span style={{ color: 'var(--sky)', fontWeight: 600 }}>{fmtTime(e.starts_at)}</span><b style={{ fontSize: 17 }}>{e.title}</b>{e.place && <span style={{ color: '#C9D4E6', fontSize: 14 }}>{e.place}</span>}{e.description && <span style={{ color: '#C9D4E6', fontSize: 14, whiteSpace: 'pre-wrap' }}>{e.description}</span>}</div>
          ))}
          {!(byDay[sel] || []).length && <p style={{ margin: 0, color: '#C9D4E6' }}>Geen evenementen op deze dag.</p>}
        </section>
      </div>
      <section className="col" style={{ gap: 12 }} aria-labelledby="alle"><h2 id="alle" style={{ fontSize: 26 }}>Aankomende evenementen</h2>
        {(upcoming || []).map((e) => { const d = dayParts(e.starts_at); return (
          <Link key={e.id} href={`/agenda?m=${ymd(e.starts_at).slice(0, 7)}&d=${ymd(e.starts_at)}`} className="card lift ev" style={{ padding: '14px 18px', gap: 16 }}>
            <div className="date"><b>{d.day}</b><small>{d.month}</small></div>
            <div><b style={{ fontSize: 16 }}>{e.title}</b><div className="meta" style={{ fontSize: 14 }}>{fmtTime(e.starts_at)}{e.place ? ' · ' + e.place : ''}</div></div>
          </Link>); })}
        {!(upcoming || []).length && <p className="meta">Er staan nog geen evenementen gepland.</p>}
      </section>
    </div></main>
  );
}
