import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { CLIENT_BRANDS } from '../data/opusContent';

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n) => String(n).padStart(2, '0');
const fmtDur = (s) => {
  const r = Math.round(s);
  return r < 60 ? `${r}s` : `${Math.floor(r / 60)}:${pad(r % 60)}`;
};
const fmtDate = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MON[m - 1]} ${y}`;
};
const aspectLabel = (f) =>
  f.h > f.w ? '9:16 vertical' : f.w > f.h ? '16:9 wide' : '1:1 square';

export default function VideoViewerModal({
  films,
  activeIdx,
  startAt,
  onClose,
  onSelectIdx
}) {
  const videoRef = useRef(null);
  const closeBtnRef = useRef(null);
  const dialogRef = useRef(null);

  const total = films.length;
  const film = activeIdx !== null && total > 0 ? films[activeIdx] : null;

  useEffect(() => {
    if (!film) return undefined;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus({ preventScroll: true });

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && document.activeElement?.tagName !== 'VIDEO') {
        onSelectIdx((activeIdx + 1) % total, 0);
      } else if (e.key === 'ArrowLeft' && document.activeElement?.tagName !== 'VIDEO') {
        onSelectIdx((activeIdx - 1 + total) % total, 0);
      }
    };

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduceMotion && dialogRef.current) {
      gsap.fromTo(
        dialogRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.3, ease: 'power2.out' }
      );
    }

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [film, activeIdx, total, onClose, onSelectIdx]);

  useEffect(() => {
    const v = videoRef.current;
    if (!film || !v) return;
    if (startAt > 0) {
      const onLoadedMeta = () => {
        if (startAt < v.duration) v.currentTime = startAt;
      };
      v.addEventListener('loadedmetadata', onLoadedMeta, { once: true });
    }
    const p = v.play();
    if (p) p.catch(() => {});
  }, [film, startAt]);

  if (!film) return null;

  const isVert = film.h >= film.w;
  const siblings = films.filter((g) => g.brandId === film.brandId);
  const metaItems = [
    ['Made', fmtDate(film.made)],
    ['Length', fmtDur(film.dur)],
    ['Format', aspectLabel(film)]
  ].filter(([, val]) => Boolean(val));

  return (
    <section
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="vTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="dark-focus fixed inset-0 z-[120] grid grid-cols-1 content-start items-center gap-[22px] overflow-y-auto bg-[radial-gradient(60%_55%_at_12%_16%,rgba(1,95,248,0.18)_0%,transparent_70%),radial-gradient(50%_50%_at_88%_82%,rgba(217,10,255,0.14)_0%,transparent_72%),rgba(7,11,20,0.95)] px-[clamp(20px,3vw,40px)] pb-10 pt-[72px] text-[#F5F5F7] backdrop-blur-[24px] md:grid-cols-2 md:gap-[5vw] md:overflow-hidden md:px-[7vw] md:pb-[7vh] md:pt-[84px]"
    >
      <button
        ref={closeBtnRef}
        type="button"
        onClick={onClose}
        className="fixed right-[clamp(20px,3vw,40px)] top-[22px] z-[5] rounded-full border border-white/[0.18] bg-[#F5F5F7]/10 px-[18px] py-2.5 text-[13px] font-semibold text-white transition-[background-color,transform] duration-200 ease-gz-out hover:bg-[#F5F5F7]/[0.18] active:scale-[0.97]"
      >
        Close ✕
      </button>

      <div className="flex h-auto min-h-0 items-center justify-center md:h-full md:justify-end">
        <div
          style={{ aspectRatio: `${film.w} / ${film.h}` }}
          className={`relative max-w-full overflow-hidden rounded-[18px] border border-white/[0.18] bg-gz-frame shadow-[0_30px_80px_rgba(0,0,0,0.55)] ${
            isVert ? 'h-[min(56vh,140vw)] w-auto md:h-[min(76vh,100%)]' : 'h-auto w-full'
          }`}
        >
          <video
            ref={videoRef}
            key={film.id}
            src={`/${film.src}`}
            poster={`/${film.poster}`}
            playsInline
            controls
            preload="metadata"
            className="h-full w-full bg-black object-contain"
          />
        </div>
      </div>

      <div className="min-w-0 max-w-[52ch]">
        <p className="text-[13px] font-semibold text-[#F5F5F7]/[0.68]">
          Film {pad(activeIdx + 1)} / {pad(total)}
        </p>

        <p className="mt-3.5 inline-flex items-center gap-[9px] text-[15px] font-bold text-white before:h-[9px] before:w-[9px] before:rounded-full before:bg-grad-orb before:content-['']">
          {film.brand}
        </p>

        <h2
          id="vTitle"
          className="mb-[18px] mt-2.5 font-display text-[clamp(28px,3.2vw,48px)] font-bold leading-[1.12] text-white"
        >
          {film.title}
        </h2>

        <dl className="grid grid-cols-[repeat(3,auto)] justify-start gap-x-8 gap-y-1">
          {metaItems.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="row-start-1 text-xs font-semibold text-[#F5F5F7]/[0.68]">{k}</dt>
              <dd className="row-start-2 text-[15px] font-semibold text-white">{v}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-[18px] inline-block rounded-[10px] border border-[#F5F5F7]/[0.22] bg-[#F5F5F7]/[0.05] px-[15px] py-2.5 text-[13.5px] font-medium text-[#F5F5F7]/90">
          {CLIENT_BRANDS.has(film.brandId)
            ? 'AI videos produced for branding and performance ads'
            : 'Created as a sample video for their brand presentation'}
        </p>

        <div className="mb-[26px] mt-[22px] flex gap-2.5">
          <button
            type="button"
            aria-label="Previous AI film"
            onClick={() => onSelectIdx((activeIdx - 1 + total) % total, 0)}
            className="h-[42px] rounded-full border border-[#F5F5F7]/[0.24] px-5 text-[13.5px] font-bold text-white transition-[background-color,transform] duration-150 ease-gz-out hover:bg-[#F5F5F7]/[0.08] active:scale-[0.97]"
          >
            ← Prev
          </button>
          <button
            type="button"
            aria-label="Next AI film"
            onClick={() => onSelectIdx((activeIdx + 1) % total, 0)}
            className="h-[42px] rounded-full bg-grad-line px-5 text-[13.5px] font-bold text-white shadow-[0_8px_24px_rgba(120,40,240,0.3)] transition-transform duration-150 ease-gz-out active:scale-[0.97]"
          >
            Next →
          </button>
        </div>

        {siblings.length > 1 && (
          <>
            <p className="mb-2.5 text-[13px] font-semibold text-[#F5F5F7]/[0.68]">
              More from this brand
            </p>
            <div className="no-scrollbar -m-1 flex gap-2.5 overflow-x-auto p-1">
              {siblings.map((g) => {
                const isCurrent = g.index === activeIdx;
                return (
                  <button
                    key={g.id}
                    type="button"
                    aria-label={`Play ${g.title}`}
                    aria-current={isCurrent ? 'true' : undefined}
                    onClick={() => onSelectIdx(g.index, 0)}
                    className={`aspect-[9/14] w-[60px] shrink-0 overflow-hidden rounded-[10px] transition-[opacity,transform,box-shadow] duration-200 ease-gz-out ${
                      isCurrent
                        ? 'opacity-100 shadow-[0_0_0_2px_#070B14,0_0_0_4px_#FFFFFF]'
                        : 'opacity-[0.48] hover:opacity-85'
                    }`}
                  >
                    <img
                      src={`/${g.poster}`}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
