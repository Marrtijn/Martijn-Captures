'use client';
import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function SettingsEditor() {
  const sb = useMemo(() => createClient(), []);
  const [about, setAbout] = useState('');
  const [services, setServices] = useState('');
  const [msg, setMsg] = useState(null);
  useEffect(() => {
    sb.from('site_settings').select('key,value').then(({ data }) => {
      (data || []).forEach((r) => { if (r.key === 'about_text') setAbout(r.value); if (r.key === 'about_services') setServices(r.value); });
    });
  }, [sb]);
  async function save(e) {
    e.preventDefault();
    const { error } = await sb.from('site_settings').upsert([{ key: 'about_text', value: about }, { key: 'about_services', value: services }]);
    setMsg(error ? { err: true, t: 'Opslaan mislukt: ' + error.message } : { t: 'Opgeslagen! Bekijk de pagina “Over”.' });
  }
  return (
    <form className="card form" onSubmit={save} style={{ maxWidth: 760 }}>
      <h2 style={{ fontSize: 24 }}>Over mij aanpassen</h2>
      <label htmlFor="ab">Tekst over jezelf</label>
      <textarea id="ab" rows={8} value={about} onChange={(e) => setAbout(e.target.value)} placeholder="Wie ben je, waarom fotografeer en film je, wat wil je laten zien?" />
      <label htmlFor="sv">Mediadiensten (één per regel, in de vorm: Titel|Uitleg)</label>
      <textarea id="sv" rows={5} value={services} onChange={(e) => setServices(e.target.value)} placeholder={'Fotografie|Evenementen, portretten en reportages.\nVideo|Videoreportages en aftermovies.'} />
      {msg && <div className={'msg' + (msg.err ? ' err' : '')} role="status">{msg.t}</div>}
      <button className="btn blue" style={{ alignSelf: 'flex-start' }}>Opslaan</button>
    </form>
  );
}
