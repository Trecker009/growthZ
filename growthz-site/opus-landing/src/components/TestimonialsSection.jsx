import { useState } from 'react';
import { TESTIMONIALS } from '../data/opusContent';

export default function TestimonialsSection({ onOpenFilmById }) {
  const [idx, setIdx] = useState(0);
  const total = TESTIMONIALS.length;
  const slide = TESTIMONIALS[idx];

  const go = (next) => {
    setIdx(((next % total) + total) % total);
  };

  return (
    <section
      aria-label="Client testimonials"
      className="dark-focus bg-gz-dark bg-[radial-gradient(circle_at_92%_88%,rgba(1,99,248,0.34)_0%,transparent_32%)] pb-[92px] pt-[84px] text-white"
    >
      <div data-gsap="reveal" className="mx-auto w-full max-w-[1300px] px-[clamp(20px,3vw,40px)]">
        <div className="relative mx-auto grid max-w-[960px] grid-cols-1 items-center gap-6 md:grid-cols-[48px_minmax(0,1fr)_48px]">
          <button
            type="button"
            aria-label="Previous testimonial"
            onClick={() => go(idx - 1)}
            className="hidden h-[46px] w-[46px] place-items-center rounded-full border border-gz-blue-royal/[0.55] bg-gz-dark-elevated/60 text-[#60A5FA] transition-[background-color,color,transform] duration-200 ease-gz-out hover:bg-gz-blue-royal hover:text-white active:scale-[0.94] md:grid"
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-[18px] w-[18px]">
              <path
                d="M12.5 5L7.5 10L12.5 15"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <div aria-live="polite" className="flex flex-col items-center text-center">
            <div aria-label="5 out of 5 stars" className="mb-[22px] inline-flex gap-[5px] text-white">
              {Array.from({ length: 5 }, (_, i) => (
                <svg key={i} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-[18px] w-[18px]">
                  <path d="M10 1.8l2.45 4.96 5.48.8-3.96 3.86.93 5.46L10 14.3l-4.9 2.58.93-5.46L2.07 7.56l5.48-.8L10 1.8z" />
                </svg>
              ))}
            </div>

            <blockquote className="max-w-[760px] text-[clamp(16.5px,1.45vw,20px)] leading-[1.68] text-[#F5F5F7]">
              {slide.quote}
            </blockquote>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
              <div className="text-center md:text-right">
                <p className="text-[15px] font-bold text-white">{slide.role}</p>
                <p className="text-[13.5px] text-gray-400">{slide.company}</p>
              </div>

              <span className="rounded-[10px] border border-white/[0.18] bg-white/[0.08] px-4 py-2 text-[15px] font-bold tracking-[-0.01em] text-white">
                {slide.company}
              </span>

              {slide.filmId && (
                <button
                  type="button"
                  onClick={() => onOpenFilmById(slide.filmId)}
                  className="inline-flex items-center gap-[7px] rounded-full border border-gz-blue/[0.45] bg-gz-blue/[0.18] px-3.5 py-[7px] text-[12.5px] font-semibold text-[#93C5FD] transition-colors duration-200 hover:bg-gz-blue hover:text-white"
                >
                  <span>{slide.filmLabel}</span>
                  <span aria-hidden="true">▶</span>
                </button>
              )}
            </div>

            <div
              role="tablist"
              aria-label="Choose testimonial slide"
              className="mt-[26px] flex items-center justify-center gap-2"
            >
              {TESTIMONIALS.map((item, i) => (
                <button
                  key={item.company}
                  type="button"
                  aria-label={`Show testimonial ${i + 1}`}
                  aria-selected={i === idx}
                  onClick={() => go(i)}
                  className={`h-2 rounded-full transition-[width,background-color] duration-200 ${
                    i === idx ? 'w-[26px] bg-white' : 'w-2 bg-white/[0.28]'
                  }`}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            aria-label="Next testimonial"
            onClick={() => go(idx + 1)}
            className="hidden h-[46px] w-[46px] place-items-center rounded-full border border-gz-blue-royal/[0.55] bg-gz-dark-elevated/60 text-[#60A5FA] transition-[background-color,color,transform] duration-200 ease-gz-out hover:bg-gz-blue-royal hover:text-white active:scale-[0.94] md:grid"
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-[18px] w-[18px]">
              <path
                d="M7.5 5L12.5 10L7.5 15"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
