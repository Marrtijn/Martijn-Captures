import Link from 'next/link';
export default function NotFound() {
  return <main className="wrap" style={{ textAlign: 'center', padding: '96px 24px' }}><h1 style={{ fontSize: 48 }}>Pagina niet gevonden</h1><p style={{ margin: '16px 0 24px' }}>Deze pagina bestaat niet (meer).</p><Link href="/" className="btn">Naar de homepage</Link></main>;
}
