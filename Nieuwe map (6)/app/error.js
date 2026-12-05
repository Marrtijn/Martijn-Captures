'use client';
export default function Error({ reset }) {
  return (
    <main className="wrap" style={{ textAlign: 'center', padding: '96px 24px' }}>
      <h1 style={{ fontSize: 40 }}>Er ging iets mis</h1>
      <p style={{ margin: '16px 0 24px', color: 'var(--mut)' }}>Probeer het opnieuw. Blijft het misgaan, kom dan later terug.</p>
      <button className="btn" onClick={() => reset()}>Opnieuw proberen</button>
    </main>
  );
}
