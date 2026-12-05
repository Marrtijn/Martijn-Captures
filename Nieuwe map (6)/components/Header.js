import Link from 'next/link';
import NavLinks from './NavLinks';
import AuthButtons from './AuthButtons';

export default function Header({ user, isAdmin, breaking }) {
  return (
    <>
      <div className="topbar"><div className="wrap">{new Intl.DateTimeFormat('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Amsterdam' }).format(new Date())}</div></div>
      <header className="site">
        <div className="wrap">
          <Link href="/" className="brand"><img src="/logo.png" alt="" />Martijn Captures</Link>
          <NavLinks />
          <AuthButtons user={user} isAdmin={isAdmin} />
        </div>
      </header>
      {breaking && (
        <div className="breaking"><div className="wrap">
          <span className="tag"><span className="dot" />Breaking</span>
          <Link href={'/nieuws/' + breaking.id} style={{ color: 'var(--navy)', fontWeight: 600, fontSize: 16 }}>{breaking.title}</Link>
        </div></div>
      )}
    </>
  );
}
