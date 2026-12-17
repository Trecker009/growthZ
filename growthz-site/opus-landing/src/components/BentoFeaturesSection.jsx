import ZGlyph from './ZGlyph';

const MINI_PREVIEWS = [
  { id: 'clever-cards-01', label: 'Clever Cards', poster: '/media/clever-cards-01.webp' },
  { id: 'arriv-05', label: 'Arriv', poster: '/media/arriv-05.webp' },
  { id: 'tanishq-01', label: 'Tanishq', poster: '/media/tanishq-01.webp' }
];

function WaveBars() {
  return (
    <div className="flex items-center gap-[5px]" aria-hidden="true">
      <i className="block h-[18px] w-1 animate-wave-pulse rounded bg-gradient-to-b from-gz-violet to-gz-coral" />
      <i
        className="block h-[34px] w-1 animate-wave-pulse rounded bg-gradient-to-b from-gz-violet to-gz-coral"
        style={{ animationDelay: '0.2s' }}
      />
      <i
        className="block h-[24px] w-1 animate-wave-pulse rounded bg-gradient-to-b from-gz-violet to-gz-coral"
        style={{ animationDelay: '0.4s' }}
      />
      <i
        className="block h-[42px] w-1 animate-wave-pulse rounded bg-gradient-to-b from-gz-violet to-gz-coral"
        style={{ animationDelay: '0.1s' }}
      />
    </div>
  );
}

export default function BentoFeaturesSection({ onOpenFilmById }) {
  return (
    <section
      id="features"
      aria-labelledby="bentoHeading"
      className="bg-white pb-[110px] pt-12 text-gz-ink-head"
    >
      <div className="mx-auto w-full max-w-[1300px] px-[clamp(20px,3vw,40px)]">
        <div data-gsap="reveal" className="mx-auto flex max-w-[820px] flex-col items-center text-center">
          <span className="mb-[18px] inline-flex items-center gap-2 rounded-full border border-gz-border-soft bg-white px-4 py-1.5 text-[13px] font-semibold text-gz-ink-head shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
            Productivity Features
          </span>
          <h2
            id="bentoHeading"
            className="break-words font-display text-[clamp(28px,3.4vw,46px)] font-bold leading-[1.2] tracking-[-0.015em] text-gz-ink-head"
          >
            Turning Text into Branded Video
          </h2>
        </div>

        <div data-gsap="stagger-group" className="mt-12 grid grid-cols-1 gap-[22px] md:grid-cols-2 lg:grid-cols-[1.15fr_0.92fr_0.92fr]">
          {/* Card 1: Tall Left */}
          <article data-gsap="stagger-item" className="flex min-w-0 flex-col justify-between gap-6 rounded-[24px] border-2 border-gz-border-bento bg-gz-bento p-[30px] shadow-bento md:col-span-2 lg:col-span-1 lg:row-span-2">
            <div>
              <h3 className="text-[clamp(20px,1.6vw,24px)] font-bold leading-[1.25] tracking-[-0.015em] text-gz-ink-head">
                Prompt-to-Cinematic Output
              </h3>
              <p className="mt-2.5 text-[15.5px] leading-[1.58] text-gz-ink-strong">
                Opus AI processes simple approved adcopies and transforms them into stunning videos. We focus on high realism, detail, and professional lighting for commercial quality.
              </p>
            </div>

            <div className="flex flex-col items-center gap-[18px] pt-2">
              <div
                aria-hidden="true"
                className="grid h-[78px] w-[78px] place-items-center rounded-full bg-grad-orb shadow-[0_18px_40px_rgba(161,94,255,0.34)]"
              >
                <ZGlyph className="h-auto w-9" />
              </div>

              <div className="w-full rounded-2xl bg-[#23262F] px-[18px] py-[15px] text-[13.5px] leading-[1.5] text-white/90 shadow-[0_14px_30px_rgba(6,11,39,0.16)]">
                No more waiting for design drafts. Get polished, platform-specific creatives in seconds.
              </div>

              <div className="grid w-full grid-cols-3 gap-2.5">
                {MINI_PREVIEWS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`Watch ${item.label} AI Film`}
                    onClick={() => onOpenFilmById(item.id)}
                    className="relative aspect-[9/12] overflow-hidden rounded-[13px] border border-gz-ink-head/[0.12] bg-gz-frame transition-transform duration-200 ease-gz-out hover:-translate-y-[3px]"
                  >
                    <img
                      src={item.poster}
                      alt={`${item.label} AI film frame`}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute inset-x-[7px] bottom-[7px] truncate rounded-[7px] bg-[#060A14]/75 px-[7px] py-[3px] text-[10.5px] font-semibold text-white">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </article>

          {/* Card 2: Top Middle */}
          <article data-gsap="stagger-item" className="flex min-w-0 flex-col justify-between gap-6 rounded-[24px] border-2 border-gz-border-bento bg-gz-bento p-[30px] shadow-bento">
            <div>
              <h3 className="text-[clamp(20px,1.6vw,24px)] font-bold leading-[1.25] tracking-[-0.015em] text-gz-ink-head">
                Native, Synchronized Audio
              </h3>
              <p className="mt-2.5 text-[15.5px] leading-[1.58] text-gz-ink-strong">
                Opus AI processes simple approved adcopies and transforms them into stunning videos. We focus on high realism, detail, and professional lighting for commercial quality.
              </p>
            </div>

            <div
              aria-hidden="true"
              className="flex h-[112px] items-center justify-center gap-2.5 rounded-[18px] bg-[linear-gradient(135deg,rgba(161,94,255,0.09),rgba(255,90,104,0.09))] px-4 py-3.5"
            >
              <WaveBars />
              <div className="grid h-[74px] w-[54px] shrink-0 place-items-center rounded-2xl bg-[#1E2230] text-white shadow-[0_10px_24px_rgba(15,23,42,0.22)]">
                <svg viewBox="0 0 24 24" fill="none" className="h-[26px] w-[26px]">
                  <rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="2" />
                  <path
                    d="M5 11a7 7 0 0 0 14 0M12 18v3M8.5 21h7"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <WaveBars />
            </div>
          </article>

          {/* Card 3: Top Right */}
          <article data-gsap="stagger-item" className="flex min-w-0 flex-col justify-between gap-6 rounded-[24px] border-2 border-gz-border-bento bg-gz-bento p-[30px] shadow-bento">
            <div>
              <h3 className="text-[clamp(20px,1.6vw,24px)] font-bold leading-[1.25] tracking-[-0.015em] text-gz-ink-head">
                You&apos;re Always in Control
              </h3>
              <p className="mt-2.5 text-[15.5px] leading-[1.58] text-gz-ink-strong">
                You decide and approve what is working best. We ensure the video size and length is apt for Google and Meta.
              </p>
            </div>

            <div aria-hidden="true" className="flex flex-col items-center justify-center gap-3.5 pb-1 pt-3">
              <div className="flex h-[46px] w-full max-w-[220px] items-center justify-between rounded-full bg-white p-[5px] shadow-[0_10px_26px_rgba(15,23,42,0.1)]">
                <div className="flex h-full w-[68%] items-center justify-end rounded-full bg-[linear-gradient(90deg,#2A7BFF_0%,#7A3CFB_52%,#FF5A68_100%)] pr-3 text-white">
                  <svg viewBox="0 0 24 24" fill="none" className="h-[18px] w-[18px]">
                    <path
                      d="M4 8h10M18 8h2M14 6v4M4 16h4M12 16h8M8 14v4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <span className="pr-3.5 text-[13px] font-bold text-[#D63C5E]">100%</span>
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                <span className="rounded-full border border-gz-border-soft bg-white px-[11px] py-1 text-xs font-semibold text-gz-ink-body">
                  Google Video
                </span>
                <span className="rounded-full border border-gz-border-soft bg-white px-[11px] py-1 text-xs font-semibold text-gz-ink-body">
                  Meta Reels 9:16
                </span>
              </div>
            </div>
          </article>

          {/* Card 4: Wide Bottom Right */}
          <article data-gsap="stagger-item" className="flex min-w-0 flex-col justify-between gap-6 rounded-[24px] border-2 border-gz-border-bento bg-gz-bento p-[30px] shadow-bento md:col-span-2">
            <div>
              <h3 className="text-[clamp(20px,1.6vw,24px)] font-bold leading-[1.25] tracking-[-0.015em] text-gz-ink-head">
                End-to-End Campaign Flow
              </h3>
              <p className="mt-2.5 text-[15.5px] leading-[1.58] text-gz-ink-strong">
                Enjoy seamless integration with our creative generation and campaign management tools for a smooth, single workflow.
              </p>
            </div>

            <div
              aria-label="Workflow from Genius copy to Opus video to Wildcard and Thrive"
              className="flex flex-wrap items-center justify-between gap-2.5 rounded-[18px] border border-gz-border-soft bg-white px-5 py-[18px]"
            >
              <span className="flex items-center gap-[9px] rounded-full bg-gz-bento px-3.5 py-2 text-[13px] font-semibold text-gz-ink-head">
                Approved Copy
              </span>
              <span aria-hidden="true" className="min-w-[18px] flex-1 border-t-2 border-dashed border-gz-border-bento" />
              <span className="inline-flex items-center gap-[9px] rounded-full bg-gz-ink-head px-4 py-2 text-[13px] font-bold text-white shadow-[0_10px_24px_rgba(1,95,248,0.22)]">
                <span aria-hidden="true" className="inline-grid h-[22px] w-[22px] place-items-center rounded-full bg-grad-badge">
                  <ZGlyph className="h-auto w-3" />
                </span>
                <span>Opus Video AI</span>
              </span>
              <span aria-hidden="true" className="min-w-[18px] flex-1 border-t-2 border-dashed border-gz-border-bento" />
              <span className="flex items-center gap-[9px] rounded-full bg-gz-bento px-3.5 py-2 text-[13px] font-semibold text-gz-ink-head">
                Wildcard &amp; Thrive Launch
              </span>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
