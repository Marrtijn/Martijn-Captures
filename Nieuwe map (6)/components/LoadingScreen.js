'use client';
import { useEffect, useState } from 'react';

export default function LoadingScreen() {
  const [state, setState] = useState('show'); // show | out | gone
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem('mc-splash') === '1'; } catch (e) {}
    if (seen) { setState('gone'); return; }
    const t = setTimeout(() => done(), 2300);
    function done() { setState('out'); try { sessionStorage.setItem('mc-splash', '1'); } catch (e) {} setTimeout(() => setState('gone'), 500); }
    window.__mcSkip = done;
    return () => clearTimeout(t);
  }, []);
  if (state === 'gone') return null;
  return (
    <div className={'splash' + (state === 'out' ? ' out' : '')} role="status" aria-label="Laden">
      <div className="ring"><i /><img src="/logo.png" alt="Logo Martijn Captures" /></div>
      <div className="fade" style={{ textAlign: 'center' }}>
        <h1>Martijn Captures</h1>
        <div style={{ color: '#9FB6DC', fontSize: 15, marginTop: 6 }}>Nieuws · Fotografie · Video</div>
      </div>
      <div className="bar"><i /></div>
      <button type="button" className="btn ghost" style={{ background: '#1C3052', color: '#fff', borderRadius: 999, height: 48, padding: '0 24px' }}
        onClick={() => window.__mcSkip && window.__mcSkip()}>Overslaan →</button>
    </div>
  );
}
