import { getSession } from '@/lib/auth';
import TipForm from '@/components/TipForm';

export const metadata = { title: 'Over' };

const DEFAULTS = {
  about_text: 'Hier komt een stukje over Martijn Captures. De beheerder past deze tekst aan in het dashboard.',
  about_services: 'Fotografie|Evenementen, portretten en reportages.\nVideo|Videoreportages en aftermovies.\nNieuws|Nieuws en 112 uit heel Nederland.',
};

export default async function About() {
  const { supabase } = await getSession();
  const { data } = await supabase.from('site_settings').select('key,value');
  const s = { ...DEFAULTS };
  (data || []).forEach((r) => { if (r.value) s[r.key] = r.value; });
  const services = s.about_services.split('\n').map((l) => l.split('|')).filter((p) => p[0]?.trim()).map(([t, d]) => ({ t: t.trim(), d: (d || '').trim() }));
  return (
    <main className="wrap"><div className="stack" style={{ gap: 48 }}>
      <section className="about">
        <img src="/logo.png" alt="Logo van Martijn Captures: Martijn met zijn camera" />
        <div className="col" style={{ flex: '1 1 380px', gap: 14 }}>
          <span className="kicker">Over</span><h1 style={{ fontSize: 44 }}>Martijn Captures</h1>
          <p style={{ margin: 0, fontSize: 18, lineHeight: 1.65, color: 'var(--txt)', whiteSpace: 'pre-wrap' }}>{s.about_text}</p>
        </div>
      </section>
      <section className="col" aria-labelledby="diensten"><h2 id="diensten" style={{ fontSize: 28 }}>Mediadiensten</h2>
        <div className="services">{services.map((x) => <div key={x.t} className="card lift"><b style={{ fontSize: 18 }}>{x.t}</b><p style={{ color: '#3D4F6C', margin: '8px 0 0' }}>{x.d}</p></div>)}</div>
      </section>
      <section id="contact" aria-labelledby="contact-h" style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start' }}>
        <div className="col" style={{ flex: '1 1 280px', gap: 10 }}>
          <h2 id="contact-h" style={{ fontSize: 28 }}>Contact of nieuwstip</h2>
          <p style={{ margin: 0, color: '#3D4F6C', lineHeight: 1.55 }}>Heb je een tip, een vraag of wil je een opdracht geven? Stuur een bericht via het formulier. Martijn leest het zo snel mogelijk.</p>
        </div>
        <TipForm />
      </section>
    </div></main>
  );
}
