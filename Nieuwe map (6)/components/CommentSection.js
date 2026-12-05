'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import { timeAgo } from '@/lib/format';

export default function CommentSection({ articleId, comments, user }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [hp, setHp] = useState('');

  async function submit(e) {
    e.preventDefault();
    if (hp) return;
    if (!text.trim()) return setMsg({ err: true, t: 'Schrijf eerst een reactie.' });
    if (!user && !name.trim()) return setMsg({ err: true, t: 'Vul je naam in.' });
    setBusy(true);
    const sb = createClient();
    const row = user
      ? { article_id: articleId, user_id: user.id, name: user.name, body: text.trim(), approved: true }
      : { article_id: articleId, user_id: null, name: name.trim().slice(0, 40), body: text.trim(), approved: false };
    const { error } = await sb.from('comments').insert(row);
    setBusy(false);
    if (error) return setMsg({ err: true, t: 'Plaatsen is niet gelukt. Probeer het later opnieuw.' });
    setText('');
    setMsg({ t: user ? 'Je reactie is geplaatst.' : 'Bedankt! Je reactie verschijnt zodra Martijn hem heeft goedgekeurd.' });
    if (user) router.refresh();
  }

  return (
    <section aria-labelledby="reacties" className="col" style={{ borderTop: '2px solid var(--navy)', paddingTop: 20, marginTop: 24 }}>
      <h2 id="reacties" style={{ fontSize: 26 }}>Reacties ({comments.length})</h2>
      {comments.map((c) => (
        <div className="cm" key={c.id}>
          <span className={'av' + (c.user_id ? '' : ' g')}>{c.name.charAt(0).toUpperCase()}</span>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <b>{c.name}</b><span className={'badge ' + (c.user_id ? 'bl' : 'gr')}>{c.user_id ? 'Lid' : 'Gast'}</span>
              <span className="meta">{timeAgo(c.created_at)}</span>
            </div>
            <p style={{ margin: '6px 0 0', whiteSpace: 'pre-wrap', color: 'var(--txt)' }}>{c.body}</p>
          </div>
        </div>
      ))}
      {comments.length === 0 && <p style={{ color: 'var(--mut)', margin: 0 }}>Nog geen reacties. Wees de eerste!</p>}
      <form className="card form" onSubmit={submit}>
        {user ? <span>Je reageert als <b>{user.name}</b></span> : (
          <>
            <label htmlFor="gname">Je naam (gast)</label>
            <input id="gname" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Bijvoorbeeld: Jan" />
            <span className="meta">Reacties van gasten worden eerst bekeken. <Link href="/login">Of log in</Link> om direct te reageren.</span>
          </>
        )}
        <label htmlFor="ctext">Reactie</label>
        <textarea id="ctext" rows={4} value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder="Schrijf een reactie…" />
        <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)} style={{ position: 'absolute', left: -9999, width: 1, height: 1, opacity: 0 }} />
        {msg && <div className={'msg' + (msg.err ? ' err' : '')} role="status">{msg.t}</div>}
        <button className="btn" style={{ alignSelf: 'flex-start' }} disabled={busy}>{busy ? 'Bezig…' : 'Plaats reactie'}</button>
      </form>
    </section>
  );
}
