import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import LoadingScreen from '@/components/LoadingScreen';
import { getSession } from '@/lib/auth';

export const metadata = {
  title: { default: 'Martijn Captures – nieuws, foto’s en video', template: '%s | Martijn Captures' },
  description: 'Lokaal nieuws, 112-meldingen, fotografie en videojournalistiek uit heel Nederland.',
  icons: { icon: '/icon.png' },
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0B1B33' };

export default async function RootLayout({ children }) {
  const { supabase, user, isAdmin } = await getSession();
  const { data: b } = await supabase.from('articles').select('id,title').eq('breaking', true)
    .gte('created_at', new Date(Date.now() - 48 * 3600 * 1000).toISOString())
    .order('created_at', { ascending: false }).limit(1);
  return (
    <html lang="nl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Source+Serif+4:opsz,wght@8..60,600;8..60,700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <LoadingScreen />
        <Header user={user} isAdmin={isAdmin} breaking={b?.[0]} />
        {children}
        <Footer />
      </body>
    </html>
  );
}
