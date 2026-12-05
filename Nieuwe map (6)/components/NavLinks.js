'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [['/', 'Home'], ['/nieuws', 'Nieuws'], ['/112', '112'], ['/weer', 'Weer'], ['/agenda', 'Agenda'], ['/fotografie', 'Fotografie'], ['/videos', 'Video’s'], ['/over', 'Over']];

export default function NavLinks() {
  const path = usePathname() || '/';
  return (
    <nav className="main" aria-label="Hoofdmenu">
      {items.map(([href, label]) => {
        const on = href === '/' ? path === '/' : path.startsWith(href);
        return <Link key={href} href={href} className={on ? 'on' : ''} aria-current={on ? 'page' : undefined}>{label}</Link>;
      })}
    </nav>
  );
}
