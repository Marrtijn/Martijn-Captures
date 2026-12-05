'use client';
import { useState, useEffect } from 'react';

export default function Gallery({ photos }) {
  const [i, setI] = useState(-1);
  useEffect(() => {
    if (i < 0) return;
    const k = (e) => {
      if (e.key === 'Escape') setI(-1);
      if (e.key === 'ArrowRight') setI((x) => (x + 1) % photos.length);
      if (e.key === 'ArrowLeft') setI((x) => (x - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [i, photos.length]);
  const p = photos[i];
  return (
    <>
      <div className="pgrid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(250px,1fr))' }}>
        {photos.map((x, n) => (
          <button key={x.id} type="button" onClick={() => setI(n)} aria-label={'Bekijk ' + x.title}>
            <img src={x.image_url} alt={x.title} loading="lazy" /><span>{x.title}</span>
          </button>
        ))}
      </div>
      {p && (
        <div role="dialog" aria-modal="true" aria-label="Foto bekijken" style={{ position: 'fixed', inset: 0, background: 'rgba(4,10,22,.94)', zIndex: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 20 }}>
          <div style={{ width: '100%', maxWidth: 1000, display: 'flex', justifyContent: 'space-between', color: '#C9D4E6', fontSize: 14 }}>
            <span>{i + 1} / {photos.length} · {p.category}</span>
            <button className="btn ghost" onClick={() => setI(-1)} aria-label="Sluiten">Sluiten ✕</button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', maxWidth: 1000, justifyContent: 'center' }}>
            <button className="btn light" aria-label="Vorige foto" onClick={() => setI((i - 1 + photos.length) % photos.length)}>←</button>
            <img src={p.image_url} alt={p.title} style={{ maxHeight: '72vh', maxWidth: '100%', objectFit: 'contain', borderRadius: 8 }} />
            <button className="btn light" aria-label="Volgende foto" onClick={() => setI((i + 1) % photos.length)}>→</button>
          </div>
          <div style={{ color: '#fff', fontWeight: 600 }}>{p.title}</div>
        </div>
      )}
    </>
  );
}
