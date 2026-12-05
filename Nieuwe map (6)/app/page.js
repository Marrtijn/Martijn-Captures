import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { getWeather } from '@/lib/weather';
import { fmtTime, timeAgo, dayParts, youtubeId } from '@/lib/format';
import ArticleRow, { Photo } from '@/components/ArticleRow';
import WeatherIcon from '@/components/WeatherIcon';

export default async function Home({ searchParams: sp }) {
  const searchParams = await sp;
  const { supabase } = await getSession();
  const cat = searchParams?.cat || '';
  const [arts, reports, events, videos, photos, weather] = await Promise.all([
    supabase.from('articles').select('id,title,category,intro,image_url,author,created_at').order('created_at', { ascending: false }).limit(30),
    supabase.from('reports').select('*').order('created_at', { ascending: false }).limit(3),
    supabase.from('events').select('*').gte('starts_at', new Date().toISOString()).order('starts_at').limit(3),
    supabase.from('videos').select('*').order('created_at', { ascending: false }).limit(3),
    supabase.from('photos').select('*').order('created_at', { ascending: false }).limit(4),
    getWeather('De Bilt'),
  ]);
  const all = arts.data || [];
  const [main, ...rest] = all;
  const side = rest.slice(0, 3);
  const latest = (cat ? all.filter((a) => a.category === cat) : rest.slice(3)).slice(0, 8);
  const cats = ['Regio', 'Politiek', 'Sport', 'Cultuur', 'Verkeer'];
  return (
    <main className="wrap"><div className="stack">
      {main ? (
        <section className="hero" aria-label="Uitgelicht">
          <Link href={'/nieuws/' + main.id} className="hero-main lift fade">
            <Photo src={main.image_url} alt={main.title} label="Hoofdfoto" />
            <div className="t">
              <span className="kicker">{main.category} · Uitgelicht</span>
              <h1>{main.title}</h1>
              {main.intro && <p>{main.intro}</p>}
              <span style={{ color: '#8EA3C4', fontSize: 14 }}>Door {main.author} · {timeAgo(main.created_at)}</span>
            </div>
          </Link>
          <div className="side" style={{ gap: 20 }}>
            {side.map((a, i) => (
              <Link key={a.id} href={'/nieuws/' + a.id} className="mini lift fade" style={{ animationDelay: 120 + i * 90 + 'ms' }}>
                <Photo src={a.image_url} alt={a.title} />
                <div className="t"><span className="kicker">{a.category}</span><h3>{a.title}</h3><span className="meta">{timeAgo(a.created_at)}</span></div>
              </Link>
            ))}
          </div>
        </section>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <h1 style={{ fontSize: 36 }}>Welkom bij Martijn Captures</h1>
          <p style={{ color: 'var(--mut)' }}>Er staan nog geen berichten. Log in als beheerder en plaats het eerste artikel via het dashboard.</p>
        </div>
      )}

      <div className="row">
        <section className="grow col" aria-labelledby="laatste">
          <div className="heading"><h2 id="laatste">Laatste nieuws</h2><Link href="/nieuws">Alle nieuws</Link></div>
          <div className="pills" role="group" aria-label="Filter op categorie">
            <Link href="/" className={'pill' + (!cat ? ' on' : '')}>Alles</Link>
            {cats.map((c) => <Link key={c} href={'/?cat=' + c} className={'pill' + (cat === c ? ' on' : '')}>{c}</Link>)}
          </div>
          {latest.map((a) => <ArticleRow key={a.id} a={a} />)}
          {latest.length === 0 && <p className="card" style={{ textAlign: 'center', color: 'var(--mut)' }}>Nog geen berichten hier.</p>}
        </section>

        <aside className="side">
          {weather && (
            <section className="weather fade" aria-labelledby="weer">
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><h2 id="weer">Weer in Nederland</h2><Link href="/weer" style={{ color: 'var(--sky)', fontSize: 14, fontWeight: 600 }}>Verwachting</Link></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <WeatherIcon />
                <div><div className="big">{weather.temp}°</div><div style={{ color: '#C9D4E6', fontSize: 15 }}>{weather.text} · {weather.city}</div></div>
              </div>
              <div className="fc">
                {weather.days.slice(1, 5).map((d) => (
                  <div key={d.date}><span style={{ color: '#9FB6DC', fontSize: 13 }}>{new Intl.DateTimeFormat('nl-NL', { weekday: 'short', timeZone: 'Europe/Amsterdam' }).format(new Date(d.date))}</span><b>{d.max}°</b><span className="r">{d.rain}%</span></div>
                ))}
              </div>
            </section>
          )}
          <section className="card fade" aria-labelledby="n112">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <h2 id="n112" style={{ fontSize: 22, display: 'flex', alignItems: 'center', gap: 10 }}><span className="tag" style={{ fontFamily: 'Inter', fontSize: 13 }}><span className="dot" />112</span>Meldingen</h2>
              <Link href="/112" style={{ fontSize: 14, fontWeight: 600 }}>Alles</Link>
            </div>
            {(reports.data || []).map((r) => (
              <div className="rep" key={r.id}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}><span className={'badge ' + (r.verified ? 'ok' : 'wn')}>{r.verified ? 'Bevestigd' : 'Onbevestigd'}</span><span className="meta">{r.place} · {fmtTime(r.created_at)}</span></div>
                <b>{r.title}</b>
              </div>
            ))}
            {!(reports.data || []).length && <p className="meta">Geen recente meldingen.</p>}
          </section>
          <section className="card fade col" aria-labelledby="agenda" style={{ gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><h2 id="agenda" style={{ fontSize: 22 }}>Agenda</h2><Link href="/agenda" style={{ fontSize: 14, fontWeight: 600 }}>Kalender</Link></div>
            {(events.data || []).map((e) => { const d = dayParts(e.starts_at); return (
              <Link key={e.id} href="/agenda" className="ev"><div className="date"><b>{d.day}</b><small>{d.month}</small></div><div><b style={{ fontSize: 15 }}>{e.title}</b><div className="meta">{fmtTime(e.starts_at)} · {e.place}</div></div></Link>
            ); })}
            {!(events.data || []).length && <p className="meta">Geen aankomende evenementen.</p>}
          </section>
          <section className="card" style={{ background: '#EAF0FC', border: 0 }}>
            <h2 style={{ fontSize: 22 }}>Nieuwstip?</h2>
            <p style={{ color: '#3D4F6C', fontSize: 15 }}>Zie of hoor je iets in je buurt? Stuur een tip, de redactie bekijkt elke tip.</p>
            <Link href="/over#contact" className="btn" style={{ display: 'flex' }}>Tip insturen</Link>
          </section>
        </aside>
      </div>

      {!!(videos.data || []).length && (
        <section aria-labelledby="videos" className="col" style={{ gap: 20 }}>
          <div className="heading"><h2 id="videos">Video’s</h2><Link href="/videos">Alle video’s</Link></div>
          <div className="grid3">
            {videos.data.map((v) => (
              <Link key={v.id} href={'/videos/' + v.id} className="vcard lift">
                <div className="vthumb">{youtubeId(v.youtube_url) && <img src={`https://i.ytimg.com/vi/${youtubeId(v.youtube_url)}/hqdefault.jpg`} alt="" loading="lazy" />}<span className="play"><svg width="22" height="22" viewBox="0 0 24 24" fill="#0B1B33" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg></span></div>
                <h3>{v.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}

      {!!(photos.data || []).length && (
        <section className="photosec" aria-labelledby="foto">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
            <div><span style={{ color: 'var(--sky)', fontSize: 13, fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase' }}>Portfolio</span><h2 id="foto" style={{ fontSize: 34 }}>Fotografie door Martijn</h2></div>
            <Link href="/fotografie" className="btn ghost">Bekijk portfolio</Link>
          </div>
          <div className="pgrid">
            {photos.data.map((p) => <Link key={p.id} href="/fotografie"><img src={p.image_url} alt={p.title} loading="lazy" /><span>{p.title}</span></Link>)}
          </div>
        </section>
      )}
    </div></main>
  );
}
