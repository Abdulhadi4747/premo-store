import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SLIDES } from '../store';

export default function Carousel() {
  const [i, setI] = useState(0);
  const paused = useRef(false);
  const go = (n) => setI((n + SLIDES.length) % SLIDES.length);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => { if (!paused.current) setI((n) => (n + 1) % SLIDES.length); }, 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <div
      className="relative mt-8 overflow-hidden rounded-2xl"
      role="region" aria-roledescription="carousel" aria-label="Offers"
      onMouseEnter={() => (paused.current = true)} onMouseLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)} onBlur={() => (paused.current = false)}
    >
      <div className="flex transition-transform duration-700 ease-out" style={{ transform: `translateX(-${i * 100}%)` }}>
        {SLIDES.map((s, n) => (
          <div key={s.title} className="grid min-w-full items-center gap-6 px-6 pb-12 pt-7 text-white sm:px-16 sm:py-10 md:grid-cols-[1.1fr_1fr] md:min-h-[320px]"
            style={{ background: s.bg }} role="group" aria-roledescription="slide" aria-label={`${n + 1} of ${SLIDES.length}`} aria-hidden={n !== i}>
            <div>
              <span className="inline-block rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-bold">{s.tag}</span>
              <h3 className="mt-3 max-w-[18ch] text-2xl font-bold sm:text-4xl">{s.title}</h3>
              <p className="mb-5 mt-3 max-w-md text-white/85">{s.text}</p>
              <Link to={`/shop?category=${encodeURIComponent(s.category)}`} tabIndex={n === i ? 0 : -1} className="btn bg-white text-ink hover:bg-white/90">{s.cta}</Link>
            </div>
            <div className="flex items-center justify-center gap-4">
              {s.images.map((src, k) => (
                <img key={src} src={src} alt="" className={`h-36 w-[46%] max-w-[230px] rounded-2xl bg-white object-cover shadow-2xl sm:h-56 ${k ? 'translate-y-4' : ''}`} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <button onClick={() => go(i - 1)} aria-label="Previous offer" className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-2xl text-ink shadow sm:grid">‹</button>
      <button onClick={() => go(i + 1)} aria-label="Next offer" className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-2xl text-ink shadow sm:grid">›</button>
      <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
        {SLIDES.map((s, n) => (
          <button key={s.title} onClick={() => go(n)} aria-label={`Show offer ${n + 1}`}
            className={`h-2 rounded-full transition-all ${n === i ? 'w-7 bg-white' : 'w-2 bg-white/50'}`} />
        ))}
      </div>
    </div>
  );
}
