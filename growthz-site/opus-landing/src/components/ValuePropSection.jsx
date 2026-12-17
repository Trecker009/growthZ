export default function ValuePropSection() {
  return (
    <section
      aria-labelledby="valPropHeading"
      className="bg-white pb-11 pt-[92px] text-gz-ink-head"
    >
      <div className="mx-auto w-full max-w-[1300px] px-[clamp(20px,3vw,40px)]">
        <div data-gsap="reveal" className="mx-auto flex max-w-[820px] flex-col items-center text-center">
          <div
            aria-hidden="true"
            className="mb-6 grid h-16 w-16 place-items-center rounded-full bg-grad-badge text-white shadow-[0_16px_36px_rgba(218,10,255,0.26)]"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7">
              <path
                d="M15 4L20 9L8 21H3V16L15 4Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M13 6L18 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M6 3V6M4.5 4.5H7.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </div>

          <h2
            id="valPropHeading"
            className="break-words font-display text-[clamp(28px,3.4vw,46px)] font-bold leading-[1.2] tracking-[-0.015em] text-gz-ink-head"
          >
            The Ultimate Tool for Creating Brand-Perfect Video Ads in Seconds.
          </h2>

          <p className="mt-[18px] max-w-[680px] text-[clamp(16px,1.15vw,18px)] leading-[1.62] text-gz-ink-body">
            Transform approved ad copies into cinematic, photorealistic clips with integrated audio and relevant call to action. The future of creative speed is here.
          </p>
        </div>
      </div>
    </section>
  );
}
