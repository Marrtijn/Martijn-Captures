import Link from 'next/link';
import { getWeather, CITIES } from '@/lib/weather';
import WeatherIcon from '@/components/WeatherIcon';

export const metadata = { title: 'Weer' };

export default async function WeatherPage({ searchParams: sp }) {
  const searchParams = await sp;
  const city = CITIES[searchParams?.stad] ? searchParams.stad : 'De Bilt';
  const w = await getWeather(city);
  const wd = (d) => new Intl.DateTimeFormat('nl-NL', { weekday: 'long', timeZone: 'Europe/Amsterdam' }).format(new Date(d));
  return (
    <main className="wrap"><div className="col" style={{ gap: 28 }}>
      <div className="page-title"><h1>Weer in Nederland</h1><p>Kies een plaats voor de verwachting.</p></div>
      <div className="pills" role="group" aria-label="Kies plaats">
        {Object.keys(CITIES).map((c) => <Link key={c} href={'/weer?stad=' + encodeURIComponent(c)} className={'pill' + (c === city ? ' on' : '')}>{c}</Link>)}
      </div>
      {!w ? <div className="card">Het weer kon nu niet worden opgehaald. Probeer het later opnieuw.</div> : (
        <>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
            <section className="weather" style={{ flex: '1 1 340px', padding: 32, gap: 20 }} aria-label="Nu">
              <h2 style={{ fontFamily: 'Inter' }}>Nu in {w.city}</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}><WeatherIcon size={88} /><div><div className="big" style={{ fontSize: 72 }}>{w.temp}°</div><div style={{ color: '#C9D4E6', fontSize: 17 }}>{w.text}</div></div></div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, borderTop: '1px solid #22385C', paddingTop: 18, fontSize: 14 }}>
                <div><div style={{ color: '#9FB6DC' }}>Wind</div><b>{w.wind} km/u</b></div>
                <div><div style={{ color: '#9FB6DC' }}>Neerslag</div><b>{w.days[0].rain}%</b></div>
                <div><div style={{ color: '#9FB6DC' }}>Gevoel</div><b>{w.feels}°</b></div>
              </div>
            </section>
            <section className="card col" style={{ flex: '999 1 420px', minWidth: 0 }} aria-labelledby="buien">
              <h2 id="buien" style={{ fontSize: 22 }}>Neerslag komende uren (mm)</h2>
              <div className="bars">{w.hours.map((h) => <div key={h.t}><span>{String(h.mm).replace('.', ',')}</span><i style={{ height: Math.max(4, Math.round(h.mm * 90)) }} /></div>)}</div>
              <div className="bars" style={{ height: 'auto' }}>{w.hours.map((h) => <div key={h.t} style={{ color: 'var(--mut)', height: 'auto' }}>{h.t}</div>)}</div>
            </section>
          </div>
          <section className="col" aria-labelledby="week"><h2 id="week" style={{ fontSize: 26 }}>Verwachting 7 dagen</h2>
            <div className="days">{w.days.map((d, i) => (
              <div key={d.date} className="card lift"><b style={{ textTransform: 'capitalize' }}>{i === 0 ? 'Vandaag' : wd(d.date)}</b><span style={{ color: '#3D4F6C', fontSize: 14 }}>{d.text}</span>
                <span style={{ fontSize: 24, fontWeight: 700 }}>{d.max}° <span style={{ fontSize: 16, color: 'var(--mut)', fontWeight: 500 }}>{d.min}°</span></span>
                <span style={{ fontSize: 13, color: 'var(--blue-d)', fontWeight: 600 }}>Kans op neerslag {d.rain}%</span><div className="rainbar"><i style={{ width: d.rain + '%' }} /></div></div>
            ))}</div>
          </section>
          <p className="meta">Weergegevens: Open-Meteo.com</p>
        </>
      )}
    </div></main>
  );
}
