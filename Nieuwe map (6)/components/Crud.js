'use client';
import { useEffect, useMemo, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';

function toLocalInput(iso) {
  if (!iso) return '';
  const d = new Date(iso); const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

async function resizeImage(file, max = 1920) {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
  return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
}

export default function Crud({ table, title, fields, titleKey = 'title', subKey, noCreate, actions = [], hint }) {
  const sb = useMemo(() => createClient(), []);
  const blank = useMemo(() => Object.fromEntries(fields.map((f) => [f.name, f.type === 'checkbox' ? !!f.default : (f.default ?? '')])), [fields]);
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(blank);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await sb.from(table).select('*').order('created_at', { ascending: false }).limit(200);
    if (error) setMsg({ err: true, t: error.message }); else setRows(data || []);
  }, [sb, table]);
  useEffect(() => { load(); }, [load]);

  async function upload(name, file) {
    if (!file) return;
    setBusy(true); setMsg({ t: 'Foto uploaden…' });
    try {
      const small = await resizeImage(file);
      const path = `${table}/${Date.now()}-${small.name.replace(/[^\w.-]/g, '_')}`;
      const { error } = await sb.storage.from('media').upload(path, small, { cacheControl: '31536000', upsert: false });
      if (error) throw error;
      const { data } = sb.storage.from('media').getPublicUrl(path);
      setForm((f) => ({ ...f, [name]: data.publicUrl })); setMsg({ t: 'Foto is geüpload.' });
    } catch (e) { setMsg({ err: true, t: 'Uploaden mislukt: ' + (e.message || e) }); }
    setBusy(false);
  }

  async function save(e) {
    e.preventDefault(); setBusy(true); setMsg(null);
    const payload = {};
    for (const f of fields) {
      let v = form[f.name];
      if (f.type === 'datetime') v = v ? new Date(v).toISOString() : null;
      if (f.required && (v === '' || v == null)) { setBusy(false); return setMsg({ err: true, t: `Vul “${f.label}” in.` }); }
      payload[f.name] = v;
    }
    const { error } = editId ? await sb.from(table).update(payload).eq('id', editId) : await sb.from(table).insert(payload);
    setBusy(false);
    if (error) return setMsg({ err: true, t: 'Opslaan mislukt: ' + error.message });
    setMsg({ t: editId ? 'Wijzigingen opgeslagen.' : 'Toegevoegd.' }); setForm(blank); setEditId(null); load();
  }

  async function remove(r) {
    if (!confirm('Weet je zeker dat je dit wilt verwijderen?')) return;
    const { error } = await sb.from(table).delete().eq('id', r.id);
    if (error) return setMsg({ err: true, t: error.message });
    load();
  }
  async function patch(r, p) { const { error } = await sb.from(table).update(p).eq('id', r.id); if (error) setMsg({ err: true, t: error.message }); else load(); }
  function edit(r) {
    setEditId(r.id);
    setForm(Object.fromEntries(fields.map((f) => [f.name, f.type === 'datetime' ? toLocalInput(r[f.name]) : (r[f.name] ?? (f.type === 'checkbox' ? false : ''))])));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  const set = (n) => (e) => setForm({ ...form, [n]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const showForm = !noCreate || editId;

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start' }}>
      {showForm && (
        <form className="card form" onSubmit={save} style={{ flex: '1 1 340px', minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <h2 style={{ fontSize: 24 }}>{editId ? title + ' bewerken' : 'Nieuw: ' + title}</h2>
            {editId && <button type="button" className="btn line sm" onClick={() => { setEditId(null); setForm(blank); }}>Annuleren</button>}
          </div>
          {hint && <p className="meta" style={{ margin: 0 }}>{hint}</p>}
          {fields.map((f) => (
            <div key={f.name} className="form" style={{ gap: 6 }}>
              {f.type === 'checkbox' ? (
                <label className="chk"><input type="checkbox" checked={!!form[f.name]} onChange={set(f.name)} />{f.label}</label>
              ) : (<>
                <label htmlFor={'f-' + f.name}>{f.label}{f.required ? ' *' : ''}</label>
                {f.type === 'textarea' ? <textarea id={'f-' + f.name} rows={f.rows || 5} value={form[f.name]} onChange={set(f.name)} />
                  : f.type === 'select' ? <select id={'f-' + f.name} value={form[f.name]} onChange={set(f.name)}>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
                  : f.type === 'image' ? (<>
                      {form[f.name] && <img src={form[f.name]} alt="" style={{ maxHeight: 140, borderRadius: 8, objectFit: 'cover' }} />}
                      <input id={'f-' + f.name} type="file" accept="image/*" onChange={(e) => upload(f.name, e.target.files?.[0])} />
                      {form[f.name] && <button type="button" className="btn line sm" style={{ alignSelf: 'flex-start' }} onClick={() => setForm({ ...form, [f.name]: '' })}>Foto weghalen</button>}
                    </>)
                  : <input id={'f-' + f.name} type={f.type === 'datetime' ? 'datetime-local' : 'text'} value={form[f.name]} onChange={set(f.name)} />}
              </>)}
            </div>
          ))}
          {msg && <div className={'msg' + (msg.err ? ' err' : '')} role="status">{msg.t}</div>}
          <button className="btn blue" style={{ alignSelf: 'flex-start' }} disabled={busy}>{editId ? 'Wijzigingen opslaan' : 'Toevoegen'}</button>
        </form>
      )}
      <section className="card" style={{ flex: '999 1 420px', minWidth: 0 }}>
        <h2 style={{ fontSize: 24, marginBottom: 8 }}>{title} ({rows.length})</h2>
        {!showForm && msg && <div className={'msg' + (msg.err ? ' err' : '')}>{msg.t}</div>}
        {rows.map((r) => (
          <div className="arow" key={r.id}>
            <div className="i">
              <b>{r[titleKey] || (r.body || '').slice(0, 90)}</b>
              {subKey && <div className="meta">{typeof subKey === 'function' ? subKey(r) : r[subKey]}</div>}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {actions.filter((a) => !a.show || a.show(r)).map((a) => <button key={a.label} className={'btn sm ' + (a.cls || 'line')} onClick={() => patch(r, a.patch)}>{typeof a.label === 'function' ? a.label(r) : a.label}</button>)}
              {fields.length > 0 && <button className="btn sm line" onClick={() => edit(r)}>Bewerken</button>}
              <button className="btn sm danger" onClick={() => remove(r)}>Verwijderen</button>
            </div>
          </div>
        ))}
        {!rows.length && <p className="meta">Nog niets.</p>}
      </section>
    </div>
  );
}
