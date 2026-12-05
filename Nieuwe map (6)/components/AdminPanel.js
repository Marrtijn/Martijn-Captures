'use client';
import { useState } from 'react';
import Crud from './Crud';
import Stats from './Stats';
import SettingsEditor from './SettingsEditor';
import { CATEGORIES, PHOTO_CATS, fmtDate, fmtTime } from '@/lib/format';

const articleFields = [
  { name: 'title', label: 'Titel', required: true },
  { name: 'category', label: 'Categorie', type: 'select', options: CATEGORIES },
  { name: 'intro', label: 'Inleiding (korte samenvatting)', type: 'textarea', rows: 3 },
  { name: 'body', label: 'Artikeltekst', type: 'textarea', rows: 10 },
  { name: 'image_url', label: 'Hoofdfoto', type: 'image' },
  { name: 'breaking', label: 'Breaking nieuws (rode balk bovenaan, 48 uur)', type: 'checkbox' },
];
const reportFields = [
  { name: 'title', label: 'Titel', required: true },
  { name: 'place', label: 'Plaats' },
  { name: 'body', label: 'Omschrijving', type: 'textarea', rows: 4 },
  { name: 'verified', label: 'Bevestigd (door hulpdiensten of zelf gezien)', type: 'checkbox' },
];
const eventFields = [
  { name: 'title', label: 'Naam evenement', required: true },
  { name: 'starts_at', label: 'Datum en tijd', type: 'datetime', required: true },
  { name: 'place', label: 'Locatie' },
  { name: 'description', label: 'Toelichting', type: 'textarea', rows: 3 },
];
const videoFields = [
  { name: 'title', label: 'Titel', required: true },
  { name: 'youtube_url', label: 'YouTube-link', required: true },
  { name: 'description', label: 'Beschrijving', type: 'textarea', rows: 3 },
];
const photoFields = [
  { name: 'title', label: 'Titel', required: true },
  { name: 'category', label: 'Categorie', type: 'select', options: PHOTO_CATS, default: 'Overig' },
  { name: 'image_url', label: 'Foto', type: 'image', required: true },
];

export default function AdminPanel({ name }) {
  const [tab, setTab] = useState('stats');
  const tabs = [['stats', 'Overzicht'], ['articles', 'Artikelen'], ['reports', '112'], ['events', 'Agenda'], ['photos', 'Foto’s'], ['videos', 'Video’s'], ['comments', 'Reacties'], ['tips', 'Berichten'], ['about', 'Over mij']];
  return (
    <div className="col" style={{ gap: 28 }}>
      <div className="page-title"><span className="kicker">Beheer</span><h1>Welkom, {name}</h1><p>Alleen jij kunt deze pagina zien.</p></div>
      <div className="admin-tabs" role="tablist">
        {tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={'pill' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{l}</button>)}
      </div>
      {tab === 'stats' && <Stats />}
      {tab === 'articles' && <Crud key="a" table="articles" title="Artikel" fields={articleFields} subKey={(r) => `${r.category} · ${fmtDate(r.created_at)} · ${r.views} keer gelezen`} />}
      {tab === 'reports' && <Crud key="r" table="reports" title="112-melding" fields={reportFields} subKey={(r) => `${r.verified ? 'Bevestigd' : 'Onbevestigd'} · ${r.place} · ${fmtDate(r.created_at)} ${fmtTime(r.created_at)}`}
        actions={[{ label: 'Markeer bevestigd', cls: 'ok', patch: { verified: true }, show: (r) => !r.verified }, { label: 'Maak onbevestigd', patch: { verified: false }, show: (r) => r.verified }]} />}
      {tab === 'events' && <Crud key="e" table="events" title="Evenement" fields={eventFields} subKey={(r) => `${fmtDate(r.starts_at)} ${fmtTime(r.starts_at)} · ${r.place}`} />}
      {tab === 'photos' && <Crud key="p" table="photos" title="Foto" fields={photoFields} subKey="category" />}
      {tab === 'videos' && <Crud key="v" table="videos" title="Video" fields={videoFields} subKey="youtube_url" />}
      {tab === 'comments' && <Crud key="c" table="comments" title="Reactie" noCreate titleKey="body" fields={[{ name: 'approved', label: 'Goedgekeurd (zichtbaar op de site)', type: 'checkbox' }]}
        subKey={(r) => `${r.name} (${r.user_id ? 'lid' : 'gast'}) · ${r.approved ? 'zichtbaar' : 'wacht op goedkeuring'}`}
        actions={[{ label: 'Goedkeuren', cls: 'ok', patch: { approved: true }, show: (r) => !r.approved }]} />}
      {tab === 'tips' && <Crud key="t" table="tips" title="Bericht" noCreate titleKey="body" fields={[{ name: 'handled', label: 'Afgehandeld', type: 'checkbox' }]}
        subKey={(r) => `${r.kind} · ${r.name}${r.email ? ' · ' + r.email : ''} · ${r.handled ? 'afgehandeld' : 'nieuw'}`}
        actions={[{ label: 'Afgehandeld', cls: 'ok', patch: { handled: true }, show: (r) => !r.handled }]} />}
      {tab === 'about' && <SettingsEditor />}
    </div>
  );
}
