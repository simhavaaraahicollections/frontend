import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { SLIDES } from "../data";

const INTERVAL = 5000;

export default function Hero() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);
  const n = SLIDES.length;

  const go = useCallback((k) => setI(((k % n) + n) % n), [n]);

  // Autoplay: restarts whenever the slide changes (so manual clicks reset the timer)
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => go(i + 1), INTERVAL);
    return () => clearTimeout(t);
  }, [i, paused, go]);

  const onTouchStart = (e) => { touchX.current = e.touches[0].clientX; setPaused(true); };
  const onTouchEnd = (e) => {
    if (touchX.current !== null) {
      const dx = e.changedTouches[0].clientX - touchX.current;
      if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1));
    }
    touchX.current = null;
    setPaused(false);
  };

  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      aria-label="Featured collections"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {SLIDES.map((s, k) => (
        <article key={s.cls} className={`slide ${s.cls} ${k === i ? "active" : ""}`} aria-hidden={k !== i}>
          <div className="bg" />
          <div className="shade" />
          <div className="content">
            <div className="eyebrow">{s.eyebrow}</div>
            <h2>
              {s.title}
              <em>{s.em}</em>
              {s.after}
            </h2>
            <p>{s.text}</p>
            <a href={s.href} className="btn cta">{s.cta} <Icon name="arrow-r" /></a>
          </div>
        </article>
      ))}

      <button className="arrow prev" onClick={() => go(i - 1)} aria-label="Previous slide"><Icon name="chev-l" /></button>
      <button className="arrow next" onClick={() => go(i + 1)} aria-label="Next slide"><Icon name="chev-r" /></button>

      <div className="dots">
        {SLIDES.map((s, k) => (
          <button key={s.cls} className={k === i ? "on" : ""} onClick={() => go(k)} aria-label={`Go to slide ${k + 1}`} />
        ))}
      </div>
    </section>
  );
}
