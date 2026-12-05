const tz = 'Europe/Amsterdam';
export const CATEGORIES = ['Regio', 'Politiek', 'Sport', 'Cultuur', 'Verkeer'];
export const PHOTO_CATS = ['Evenementen', 'Natuur', '112', 'Portretten', 'Overig'];

export function fmtDate(d) {
  return new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: tz }).format(new Date(d));
}
export function fmtTime(d) {
  return new Intl.DateTimeFormat('nl-NL', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(new Date(d));
}
export function fmtDay(d) {
  return new Intl.DateTimeFormat('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', timeZone: tz }).format(new Date(d));
}
export function dayParts(d) {
  const dt = new Date(d);
  return {
    day: new Intl.DateTimeFormat('nl-NL', { day: '2-digit', timeZone: tz }).format(dt),
    month: new Intl.DateTimeFormat('nl-NL', { month: 'short', timeZone: tz }).format(dt).replace('.', ''),
  };
}
export function timeAgo(d) {
  const s = Math.max(1, Math.round((Date.now() - new Date(d).getTime()) / 1000));
  if (s < 3600) return Math.max(1, Math.round(s / 60)) + ' min geleden';
  if (s < 86400) return Math.round(s / 3600) + ' uur geleden';
  if (s < 604800) return Math.round(s / 86400) + ' dagen geleden';
  return fmtDate(d);
}
export function youtubeId(url = '') {
  const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : (/^[A-Za-z0-9_-]{11}$/.test(url) ? url : null);
}
