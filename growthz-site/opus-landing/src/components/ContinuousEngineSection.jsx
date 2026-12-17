import { ENGINE_PILLARS_BOTTOM, ENGINE_PILLARS_TOP } from '../data/opusContent';

function PillarIcon({ id }) {
  switch (id) {
    case 'continuous':
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-[26px] w-[26px]">
          <rect x="3" y="5" width="14" height="14" rx="3" stroke="currentColor" strokeWidth="1.8" />
          <path d="M17 10l4-2.5v9L17 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'precision':
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-[26px] w-[26px]">
          <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'quick':
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-[26px] w-[26px]">
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'loop':
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-[26px] w-[26px]">
          <path
            d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-[26px] w-[26px]">
          <path
            d="M6 4v6a6 6 0 0 0 12 0V4M6 8h3M15 8h3M9 20h6M12 16v4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

function PillarCard({ item }) {
  return (
    <article
      data-gsap="stagger-item"
      className="flex flex-col items-center rounded-[20px] border border-white/[0.09] bg-white/[0.03] px-7 py-8 text-center transition-[transform,border-color] duration-200 ease-gz-out hover:-translate-y-[3px] hover:border-gz-blue/[0.45]"
    >
      <div
        aria-hidden="true"
        className="mb-5 grid h-[52px] w-[52px] place-items-center rounded-[14px] bg-white/[0.06] text-white"
      >
        <PillarIcon id={item.id} />
      </div>
      <h3 className="text-[19px] font-bold leading-[1.3] text-white">{item.title}</h3>
      <p className="mt-3 text-[15px] leading-[1.62] text-gray-300">{item.body}</p>
    </article>
  );
}

export default function ContinuousEngineSection() {
  return (
    <section
      aria-labelledby="engineHeading"
      className="dark-focus bg-gz-dark bg-[radial-gradient(45%_45%_at_50%_0%,rgba(1,99,248,0.14)_0%,transparent_72%)] pb-[88px] pt-[104px] text-white"
    >
      <div className="mx-auto w-full max-w-[1300px] px-[clamp(20px,3vw,40px)]">
        <div data-gsap="reveal" className="mx-auto flex max-w-[820px] flex-col items-center text-center">
          <h2
            id="engineHeading"
            className="break-words font-display text-[clamp(28px,3.4vw,46px)] font-bold leading-[1.2] tracking-[-0.015em] text-white"
          >
            Producing High-Impact Creatives Continuously.
          </h2>
        </div>

        <div data-gsap="stagger-group" className="mt-[58px] grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {ENGINE_PILLARS_TOP.map((item) => (
            <PillarCard key={item.id} item={item} />
          ))}
        </div>

        <div data-gsap="stagger-group" className="mt-7 grid grid-cols-1 justify-center gap-7 md:grid-cols-[repeat(2,minmax(0,380px))]">
          {ENGINE_PILLARS_BOTTOM.map((item) => (
            <PillarCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
