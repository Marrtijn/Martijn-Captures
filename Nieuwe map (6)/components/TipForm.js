'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function TipForm() {
  const [f, setF] = useState({ kind: 'Nieuwstip', name: '', email: '', body: '' });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [hp, setHp] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    if (hp) return setMsg({ t: 'Bedankt! Je bericht is verstuurd.' });
    if (!f.name.trim() || !f.body.trim()) return setMsg({ err: true, t: 'Vul je naam en bericht in.' });
    setBusy(true);
    const { error } = await createClient().from('tips').insert({ kind: f.kind, name: f.name.trim(), email: f.email.trim(), body: f.body.trim() });
    setBusy(false);
    if (error) return setMsg({ err: true, t: 'Versturen is niet gelukt. Probeer het later opnieuw.' });
    setF({ ...f, name: '', email: '', body: '' });
    setMsg({ t: 'Bedankt! Je bericht is verstuurd.' });
  }

  return (
    <form className="card form" onSubmit={submit} style={{ flex: '999 1 420px', minWidth: 0 }}>
      <label htmlFor="tk">Waarover?</label>
      <select id="tk" value={f.kind} onChange={set('kind')}><option>Nieuwstip</option><option>Vraag</option><option>Opdracht</option></select>
      <label htmlFor="tn">Naam</label>
      <input id="tn" value={f.name} onChange={set('name')} maxLength={80} />
      <label htmlFor="te">E-mailadres (optioneel, zodat Martijn kan antwoorden)</label>
      <input id="te" type="email" value={f.email} onChange={set('email')} maxLength={120} />
      <label htmlFor="tb">Bericht</label>
      <textarea id="tb" rows={5} value={f.body} onChange={set('body')} maxLength={4000} />
      <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)} style={{ position: 'absolute', left: -9999, width: 1, height: 1, opacity: 0 }} />
      {msg && <div className={'msg' + (msg.err ? ' err' : '')} role="status">{msg.t}</div>}
      <button className="btn" style={{ alignSelf: 'flex-start' }} disabled={busy}>{busy ? 'Bezig…' : 'Versturen'}</button>
    </form>
  );
}
