'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function Login() {
  const router = useRouter();
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault(); setMsg(null); setBusy(true);
    const sb = createClient();
    if (mode === 'login') {
      const { error } = await sb.auth.signInWithPassword({ email: f.email.trim(), password: f.password });
      setBusy(false);
      if (error) return setMsg({ err: true, t: 'E-mailadres of wachtwoord klopt niet (of je e-mail is nog niet bevestigd).' });
      router.push('/'); router.refresh();
    } else {
      if (f.password.length < 8) { setBusy(false); return setMsg({ err: true, t: 'Kies een wachtwoord van minimaal 8 tekens.' }); }
      const { error } = await sb.auth.signUp({ email: f.email.trim(), password: f.password, options: { data: { name: f.name.trim() || 'Lid' }, emailRedirectTo: location.origin + '/auth/callback' } });
      setBusy(false);
      if (error) return setMsg({ err: true, t: 'Account maken is niet gelukt: ' + error.message });
      setMsg({ t: 'Bijna klaar! We hebben je een e-mail gestuurd. Klik op de link erin om je account te bevestigen.' });
    }
  }

  return (
    <main className="wrap"><div style={{ maxWidth: 440, margin: '0 auto' }}>
      <form className="card form fade" onSubmit={submit} style={{ padding: 28, gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><img src="/logo.png" alt="" style={{ width: 48, height: 48, borderRadius: '50%' }} /><h1 style={{ fontSize: 28 }}>{mode === 'login' ? 'Inloggen' : 'Account maken'}</h1></div>
        {mode === 'register' && <><label htmlFor="n">Naam (zichtbaar bij je reacties)</label><input id="n" value={f.name} onChange={set('name')} maxLength={40} required /></>}
        <label htmlFor="e">E-mailadres</label><input id="e" type="email" value={f.email} onChange={set('email')} autoComplete="username" required />
        <label htmlFor="p">Wachtwoord</label><input id="p" type="password" value={f.password} onChange={set('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required />
        {msg && <div className={'msg' + (msg.err ? ' err' : '')} role="status">{msg.t}</div>}
        <button className="btn" disabled={busy} style={{ height: 48 }}>{busy ? 'Bezig…' : mode === 'login' ? 'Inloggen' : 'Account maken'}</button>
        <button type="button" className="btn line" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setMsg(null); }}>{mode === 'login' ? 'Nog geen account? Maak er een' : 'Ik heb al een account'}</button>
        <p className="meta" style={{ margin: 0 }}>Reageren kan ook zonder account, als gast met alleen een naam.</p>
      </form>
    </div></main>
  );
}
