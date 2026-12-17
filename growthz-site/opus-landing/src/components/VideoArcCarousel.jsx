import { useEffect, useMemo, useRef, useState } from 'react';

const POOL_SIZE = 13;
const EASE_IN_MS = 400; // 400ms movement ease-in
const CRUISE_SPEED = 0.44; // constant cards/sec glide

const mod = (n, m) => ((n % m) + m) % m;

const fmtClock = (s) => {
  const safe = Number.isFinite(s) && s >= 0 ? Math.floor(s) : 0;
  const mins = Math.floor(safe / 60);
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
};

export default function VideoArcCarousel({ films, viewerOpen, onOpenFilm }) {
  const cardRefs = useRef([]);
  const imgRefs = useRef([]);
  const vidRefs = useRef([]);
  const seekFillRefs = useRef([]);
  const seekBarRefs = useRef([]);
  const timeRefs = useRef([]);

  const slotMetaRef = useRef(
    Array.from({ length: POOL_SIZE }, () => ({
      virtualRing: null,
      filmIdx: -1,
      visible: false
    }))
  );

  const hoveredSlotRef = useRef(null);
  const viewerOpenRef = useRef(viewerOpen);
  const easeStartRef = useRef(performance.now());

  const [hoveredSlot, setHoveredSlot] = useState(null);
  const [unmutedSlot, setUnmutedSlot] = useState(null);

  // Curated cross-brand ring order
  const arcOrder = useMemo(() => {
    if (!films.length) return [];
    const headIds = ['clever-cards-01', 'choice-01', 'ai-influencer-01', 'supermoney-01', 'icici-01'];
    const tailIds = ['pulse-01', 'dieture-13', 'tanishq-01', 'arriv-01'];
    const used = new Set([...headIds, ...tailIds]);
    const findIdx = (id) => films.findIndex((f) => f.id === id);

    const head = headIds.map(findIdx).filter((i) => i >= 0);
    const tail = tailIds.map(findIdx).filter((i) => i >= 0);
    const middle = films.map((_, i) => i).filter((i) => !used.has(films[i].id));
    return [...head, ...middle, ...tail];
  }, [films]);

  // Sync modal open/close state with inline playback & 400ms ease-in resume
  useEffect(() => {
    viewerOpenRef.current = viewerOpen;
    if (viewerOpen) {
      if (hoveredSlotRef.current !== null) {
        const prevVid = vidRefs.current[hoveredSlotRef.current];
        if (prevVid) prevVid.muted = true;
      }
      hoveredSlotRef.current = null;
      setHoveredSlot(null);
      setUnmutedSlot(null);
      vidRefs.current.forEach((v) => {
        if (v && !v.paused) v.pause();
      });
    } else {
      easeStartRef.current = performance.now();
      slotMetaRef.current.forEach((meta, idx) => {
        const v = vidRefs.current[idx];
        if (meta.visible && v && v.paused) {
          v.play().catch(() => {});
        }
      });
    }
  }, [viewerOpen]);

  // Main 60fps 3D cylindrical carousel loop
  useEffect(() => {
    const N = arcOrder.length;
    if (!N) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pos = 0;
    let lastTime = performance.now();
    easeStartRef.current = performance.now();
    let rafId = 0;

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      if (!reduceMotion && hoveredSlotRef.current === null && !viewerOpenRef.current) {
        const elapsedMs = Math.max(0, now - easeStartRef.current);
        const t = Math.min(elapsedMs / EASE_IN_MS, 1);
        const easeInFactor = t * t; // 400ms ease-in curve into constant motion
        pos += CRUISE_SPEED * easeInFactor * dt;
      }

      const baseRing = Math.round(pos);
      const vw = window.innerWidth;
      const isMobile = vw < 780;
      const angleStepDeg = isMobile ? 16.5 : 13.4;
      const radius = isMobile
        ? Math.max(460, vw * 1.05)
        : Math.min(Math.max(vw * 0.86, 760), 1240);
      const archDrop = isMobile ? 5.5 : 6.8;
      const halfSpan = Math.floor(POOL_SIZE / 2);

      for (let k = -halfSpan; k <= halfSpan; k++) {
        const virtualRing = baseRing + k;
        const slotIdx = mod(virtualRing, POOL_SIZE);
        const el = cardRefs.current[slotIdx];
        const img = imgRefs.current[slotIdx];
        const vid = vidRefs.current[slotIdx];
        const meta = slotMetaRef.current[slotIdx];
        if (!el || !img || !vid || !meta) continue;

        const d = virtualRing - pos;
        const absD = Math.abs(d);
        const ringIdx = mod(virtualRing, N);
        const filmIdx = arcOrder[ringIdx];

        if (meta.virtualRing !== virtualRing || meta.filmIdx !== filmIdx) {
          const f = films[filmIdx];
          meta.virtualRing = virtualRing;
          meta.filmIdx = filmIdx;
          vid.classList.remove('opacity-100');
          vid.classList.add('opacity-0');
          img.src = `/${f.poster}`;
          img.alt = '';
          el.setAttribute('aria-label', `Preview AI video: ${f.brand} — ${f.title}`);
        }

        const isVisible = absD <= 4.95;
        meta.visible = isVisible;

        if (isVisible) {
          const f = films[filmIdx];
          const srcPath = `/${f.src}`;
          if (vid.getAttribute('data-src') !== srcPath) {
            vid.muted = true;
            vid.src = srcPath;
            vid.setAttribute('data-src', srcPath);
          }
        } else {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          if (!vid.paused) vid.pause();
          continue;
        }

        const thetaDeg = d * angleStepDeg;
        const thetaRad = (thetaDeg * Math.PI) / 180;
        const x = radius * Math.sin(thetaRad);
        const z = radius * (Math.cos(thetaRad) - 1);
        const y = d * d * archDrop;
        const rotZ = d * 1.35;

        const fadeStart = isMobile ? 2.4 : 3.85;
        const fadeEnd = isMobile ? 3.35 : 4.88;
        const tFade = Math.min(Math.max((absD - fadeStart) / (fadeEnd - fadeStart), 0), 1);
        const opacity = 1 - tFade * tFade * (3 - 2 * tFade);

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${thetaDeg.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg)`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex =
          hoveredSlotRef.current === slotIdx ? '80' : String(50 - Math.round(absD * 10));
        el.style.pointerEvents = opacity > 0.15 ? 'auto' : 'none';

        if (!viewerOpenRef.current) {
          if (hoveredSlotRef.current === null || hoveredSlotRef.current === slotIdx) {
            if (vid.paused) vid.play().catch(() => {});
          } else if (!vid.paused) {
            vid.pause();
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [arcOrder, films]);

  const updateHudProgress = (slotIdx) => {
    const vid = vidRefs.current[slotIdx];
    const meta = slotMetaRef.current[slotIdx];
    const seekFill = seekFillRefs.current[slotIdx];
    const seekBar = seekBarRefs.current[slotIdx];
    const timeEl = timeRefs.current[slotIdx];
    if (!vid || !meta) return;

    const fallbackDur = films[meta.filmIdx] ? films[meta.filmIdx].dur : 0;
    const dur = vid.duration || fallbackDur;
    if (dur > 0) {
      const pct = Math.min(100, Math.max(0, (vid.currentTime / dur) * 100));
      if (seekFill) seekFill.style.width = `${pct.toFixed(1)}%`;
      if (seekBar) seekBar.setAttribute('aria-valuenow', String(Math.round(pct)));
      if (timeEl) timeEl.textContent = `${fmtClock(vid.currentTime)} / ${fmtClock(dur)}`;
    }
  };

  const handlePointerEnter = (slotIdx) => {
    const meta = slotMetaRef.current[slotIdx];
    if (viewerOpenRef.current || !meta || !meta.visible) return;

    hoveredSlotRef.current = slotIdx;
    setHoveredSlot(slotIdx);

    vidRefs.current.forEach((v, idx) => {
      if (!v) return;
      if (idx === slotIdx) {
        if (v.paused) v.play().catch(() => {});
        updateHudProgress(slotIdx);
      } else {
        v.muted = true;
        if (!v.paused) v.pause();
      }
    });
  };

  const handlePointerLeave = (slotIdx) => {
    if (hoveredSlotRef.current !== slotIdx) return;
    const vid = vidRefs.current[slotIdx];
    if (vid) vid.muted = true;

    hoveredSlotRef.current = null;
    setHoveredSlot(null);
    setUnmutedSlot(null);
    easeStartRef.current = performance.now();

    if (!viewerOpenRef.current) {
      slotMetaRef.current.forEach((meta, idx) => {
        const v = vidRefs.current[idx];
        if (meta.visible && v && v.paused) {
          v.play().catch(() => {});
        }
      });
    }
  };

  const toggleMute = (e, slotIdx) => {
    e.stopPropagation();
    const vid = vidRefs.current[slotIdx];
    if (!vid) return;
    vid.muted = !vid.muted;
    setUnmutedSlot(vid.muted ? null : slotIdx);
    if (!vid.muted && vid.paused) {
      vid.play().catch(() => {});
    }
  };

  const handleSeek = (e, slotIdx) => {
    e.stopPropagation();
    const vid = vidRefs.current[slotIdx];
    const meta = slotMetaRef.current[slotIdx];
    const seekBar = seekBarRefs.current[slotIdx];
    if (!vid || !meta || !seekBar) return;

    const rect = seekBar.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const dur = vid.duration || (films[meta.filmIdx] ? films[meta.filmIdx].dur : 0);
    if (dur > 0) {
      vid.currentTime = ratio * dur;
      updateHudProgress(slotIdx);
    }
  };

  const handleOpenModal = (e, slotIdx) => {
    e.stopPropagation();
    const meta = slotMetaRef.current[slotIdx];
    const vid = vidRefs.current[slotIdx];
    if (meta && meta.filmIdx >= 0) {
      onOpenFilm(meta.filmIdx, vid ? vid.currentTime : 0);
    }
  };

  const revealVideo = (slotIdx) => {
    const vid = vidRefs.current[slotIdx];
    if (vid) {
      vid.classList.remove('opacity-0');
      vid.classList.add('opacity-100');
    }
  };

  return (
    <div className="pointer-events-none relative z-[3] flex w-full select-none flex-col items-center">
      <div
        id="arcViewport"
        role="region"
        aria-label="3D carousel of AI videos created with Opus"
        className="perspective-arc pointer-events-none relative h-[244px] w-full touch-pan-y md:h-[clamp(256px,29vh,312px)]"
      >
        <div
          id="arcTrack"
          className="preserve-3d pointer-events-none relative h-full w-full"
        >
          {Array.from({ length: POOL_SIZE }, (_, slotIdx) => {
            const isHovered = hoveredSlot === slotIdx;
            const isDimmed = hoveredSlot !== null && !isHovered;
            const isUnmuted = unmutedSlot === slotIdx;

            return (
              <div
                key={slotIdx}
                ref={(el) => {
                  cardRefs.current[slotIdx] = el;
                }}
                role="group"
                tabIndex={0}
                onPointerEnter={() => handlePointerEnter(slotIdx)}
                onPointerLeave={() => handlePointerLeave(slotIdx)}
                onClick={(e) => handleOpenModal(e, slotIdx)}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && e.currentTarget === e.target) {
                    e.preventDefault();
                    handleOpenModal(e, slotIdx);
                  }
                }}
                className={`backface-hidden absolute left-1/2 top-2 -ml-[87px] h-[224px] w-[174px] origin-[50%_55%] cursor-pointer overflow-hidden rounded-[20px] border-[1.5px] bg-gz-hero-panel will-change-[transform,opacity] transition-[border-color,box-shadow,filter] duration-200 md:-ml-[calc(clamp(186px,15.4vw,226px)/2)] md:h-[clamp(224px,25.5vh,272px)] md:w-[clamp(186px,15.4vw,226px)] ${
                  isHovered
                    ? 'border-white shadow-arc-hover'
                    : 'border-white/[0.28] shadow-arc-card'
                } ${isDimmed ? 'brightness-[0.48] saturate-[0.85]' : ''}`}
              >
                <img
                  ref={(el) => {
                    imgRefs.current[slotIdx] = el;
                  }}
                  alt=""
                  loading="eager"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                />

                <video
                  ref={(el) => {
                    vidRefs.current[slotIdx] = el;
                  }}
                  muted
                  loop
                  playsInline
                  preload="auto"
                  onLoadedData={() => revealVideo(slotIdx)}
                  onPlaying={() => revealVideo(slotIdx)}
                  onTimeUpdate={() => {
                    if (hoveredSlotRef.current === slotIdx) updateHudProgress(slotIdx);
                  }}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300"
                />

                {/* Hover-only inline full-video preview controls */}
                <div
                  className={` absolute inset-0 z-[3] flex flex-col justify-between bg-[linear-gradient(180deg,rgba(6,10,20,0.48)_0%,rgba(6,10,20,0)_30%,rgba(6,10,20,0)_64%,rgba(6,10,20,0.82)_100%)] p-2.5 transition-opacity duration-200 ${
                    isHovered ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
                  }`}
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      aria-label={isUnmuted ? 'Mute video audio' : 'Unmute video audio'}
                      onClick={(e) => toggleMute(e, slotIdx)}
                      className="inline-grid h-8 w-8 place-items-center rounded-full border border-white/[0.24] bg-gz-hero-panel/[0.76] text-white backdrop-blur-[8px] transition-[background-color,border-color,transform] duration-150 ease-gz-out hover:scale-105 hover:border-gz-blue hover:bg-gz-blue"
                    >
                      {isUnmuted ? (
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-[15px] w-[15px]">
                          <path d="M11 5L6 9H2v6h4l5 4V5z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                          <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-[15px] w-[15px]">
                          <path d="M11 5L6 9H2v6h4l5 4V5z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                          <path d="M22 9l-6 6M16 9l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                      )}
                    </button>
                  </div>

                  <div className="flex flex-col gap-[7px]">
                    <div className="flex items-center justify-between gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => handleOpenModal(e, slotIdx)}
                        className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-white/[0.94] px-2.5 py-1 text-[11px] font-bold text-gz-ink-head transition-[transform,background-color] duration-150 ease-gz-out hover:scale-[1.03] hover:bg-white"
                      >
                        <span>Full Preview</span>
                        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-[11px] w-[11px] shrink-0">
                          <path
                            d="M7 3H3v4M13 3h4v4M17 13v4h-4M3 13v4h4"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                      <span
                        ref={(el) => {
                          timeRefs.current[slotIdx] = el;
                        }}
                        className="shrink-0 whitespace-nowrap text-[10.5px] font-semibold tabular-nums text-[#F5F5F7]/90"
                      >
                        0:00 / 0:00
                      </span>
                    </div>

                    <div
                      ref={(el) => {
                        seekBarRefs.current[slotIdx] = el;
                      }}
                      role="slider"
                      aria-label="Seek video preview"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={0}
                      onClick={(e) => handleSeek(e, slotIdx)}
                      className="h-[5px] w-full cursor-pointer overflow-hidden rounded-full bg-white/[0.26]"
                    >
                      <span
                        ref={(el) => {
                          seekFillRefs.current[slotIdx] = el;
                        }}
                        className="block h-full w-0 rounded-full bg-grad-badge"
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
