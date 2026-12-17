import { useEffect, useRef, useState } from 'react';

const REEL_IDS = [
  'clever-cards-01',
  'clever-cards-02',
  'clever-cards-03',
  'clever-cards-04',
  'clever-cards-05'
];

const MAX_CLIP_MS = 7000;

/**
 * Muted 16:9 showreel background. Crossfades between the 16:9 AI films.
 * A dark scrim keeps foreground text above WCAG AA (4.5:1) contrast.
 */
export default function CtaShowreel({ films }) {
  const clips = REEL_IDS.map((id) => films.find((f) => f.id === id)).filter(Boolean);
  const [active, setActive] = useState(0);
  const videoRefs = useRef([]);
  const reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (!clips.length || reduceMotion) return undefined;
    const v = videoRefs.current[active];
    if (v) {
      v.currentTime = 0;
      v.play().catch(() => {});
    }
    videoRefs.current.forEach((el, i) => {
      if (el && i !== active) {
        // let the outgoing clip finish its crossfade before pausing
        setTimeout(() => el.pause(), 900);
      }
    });
    const timer = setTimeout(() => setActive((a) => (a + 1) % clips.length), MAX_CLIP_MS);
    return () => clearTimeout(timer);
  }, [active, clips.length, reduceMotion]);

  if (!clips.length) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {clips.map((f, i) => (
        <video
          key={f.id}
          ref={(el) => {
            videoRefs.current[i] = el;
          }}
          src={`/${f.src}`}
          poster={`/${f.poster}`}
          muted
          loop
          playsInline
          preload={i === 0 ? 'auto' : 'metadata'}
          tabIndex={-1}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[900ms] ease-in-out ${
            i === active ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ))}
      {/* Scrim: #0A1323 at 62% (reduced by 20%) keeps white text >5:1 WCAG AA */}
      <div className="absolute inset-0 bg-[#0A1323]/[0.62]" />
      {/* Bottom-to-top gradient: reduced by 10% to reveal more video while still hiding bottom subtitles */}
      <div className="absolute inset-0 bg-[linear-gradient(to_top,#0A1323_0%,#0A1323_18%,rgba(10,19,35,0.75)_32%,rgba(10,19,35,0)_60%)]" />
    </div>
  );
}
