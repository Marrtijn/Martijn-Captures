import { createClient } from '@/lib/supabase/server';

export default async function sitemap() {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
  const sb = await createClient();
  const [a, v] = await Promise.all([
    sb.from('articles').select('id,created_at').order('created_at', { ascending: false }).limit(500),
    sb.from('videos').select('id,created_at').order('created_at', { ascending: false }).limit(200),
  ]);
  const pages = ['', '/nieuws', '/112', '/weer', '/agenda', '/fotografie', '/videos', '/over', '/privacy'].map((p) => ({ url: base + p, changeFrequency: 'daily' }));
  return [
    ...pages,
    ...(a.data || []).map((x) => ({ url: `${base}/nieuws/${x.id}`, lastModified: x.created_at })),
    ...(v.data || []).map((x) => ({ url: `${base}/videos/${x.id}`, lastModified: x.created_at })),
  ];
}
