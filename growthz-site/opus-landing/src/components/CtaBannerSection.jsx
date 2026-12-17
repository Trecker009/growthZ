import ZGlyph from './ZGlyph';
import CtaShowreel from './CtaShowreel';

export default function CtaBannerSection({ films = [] }) {
  return (
    <section
      id="cta"
      aria-labelledby="ctaHeading"
      className="dark-focus relative isolate overflow-clip border-t border-white/[0.09] bg-[#0A1323] pb-[108px] pt-24 text-white"
    >
      <CtaShowreel films={films} />
      <div data-gsap="reveal" className="relative z-[1] mx-auto w-full max-w-[1300px] px-[clamp(20px,3vw,40px)]">
        <div className="mx-auto flex max-w-[780px] flex-col items-center text-center">
          <div
            aria-hidden="true"
            className="grid h-[78px] w-[78px] place-items-center rounded-full bg-grad-orb shadow-[0_18px_40px_rgba(161,94,255,0.34)]"
          >
            <ZGlyph className="h-auto w-9" />
          </div>

          <h2
            id="ctaHeading"
            className="mt-[26px] font-display text-[clamp(32px,4.2vw,56px)] font-bold leading-[1.16] text-white"
          >
            The Growth Team You Wish, You Had
          </h2>

          <p className="mt-[18px] max-w-[560px] text-[17px] leading-[1.6] text-gray-300">
            All your content, campaigns, and performance—done faster, smarter, and built to scale.
          </p>

          <a
            href="https://www.growthz.ai/login"
            className="group mt-8 inline-flex h-14 items-center gap-3.5 rounded-full bg-white pl-2.5 pr-[26px] text-[16px] font-bold text-gz-ink-head shadow-[0_18px_44px_rgba(0,0,0,0.36)] transition-[transform,box-shadow] duration-200 ease-gz-out hover:-translate-y-0.5 hover:shadow-[0_22px_50px_rgba(1,95,248,0.36)] active:scale-[0.97]"
          >
            <span
              aria-hidden="true"
              className="inline-grid h-[38px] w-[38px] shrink-0 place-items-center rounded-full bg-grad-badge text-white transition-transform duration-200 ease-gz-out group-hover:rotate-12 group-hover:scale-[1.04]"
            >
              <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                <path
                  d="M5 10H15M15 10L10.5 5.5M15 10L10.5 14.5"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span>Start Free Trial</span>
          </a>

          <p className="mt-4 text-[13px] text-gray-300">*No Credit Card Required</p>
        </div>
      </div>
    </section>
  );
}
