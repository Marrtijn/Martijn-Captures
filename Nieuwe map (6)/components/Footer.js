import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="site">
      <div className="wrap top">
        <div style={{ maxWidth: 360 }}>
          <div className="brand" style={{ fontSize: 22 }}><img src="/logo.png" alt="" style={{ width: 56, height: 56 }} />Martijn Captures</div>
          <p style={{ fontSize: 14 }}>Nieuws, fotografie en videojournalistiek uit heel Nederland.</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14 }}>
          <b style={{ color: '#fff' }}>Meer</b>
          <Link href="/over">Over en tips insturen</Link>
          <Link href="/privacy">Privacyverklaring</Link>
        </div>
      </div>
      <div className="copy"><div className="wrap">
        <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><img src="/logo.png" alt="" />© {new Date().getFullYear()} Martijn Captures. Alle rechten voorbehouden.</span>
        <span>Foto’s en video’s zijn eigendom van Martijn Captures.</span>
      </div></div>
    </footer>
  );
}
