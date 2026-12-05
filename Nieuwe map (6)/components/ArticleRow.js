import Link from 'next/link';
import { timeAgo } from '@/lib/format';

export function Photo({ src, alt = '', style, label = 'Foto' }) {
  return <div className="ph" style={style}>{src ? <img src={src} alt={alt} loading="lazy" /> : label}</div>;
}

export default function ArticleRow({ a }) {
  return (
    <Link href={'/nieuws/' + a.id} className="alist fade">
      <Photo src={a.image_url} alt={a.title} />
      <div className="t">
        <span className="kicker">{a.category}</span>
        <h3>{a.title}</h3>
        {a.intro && <p>{a.intro}</p>}
        <span className="meta">Door {a.author} · {timeAgo(a.created_at)}</span>
      </div>
    </Link>
  );
}
