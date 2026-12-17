import { useState } from 'react';

/**
 * Plan structure is derived from the Creative Suite (GRO) deliverables on
 * growthz.ai/pricing (video ads, static + animated creatives, templates, download & save,
 * free audits, email support). Creative Suite is $149/mo, 25% off when billed yearly.
 * NOTE: growthZ.ai does not publish standalone Opus / Rainbow + Opus prices, so the
 * monthly prices below are proposed and should be confirmed by the team.
 */
const YEARLY_DISCOUNT = 0.25;

const PLANS = [
  {
    id: 'opus',
    name: 'Opus',
    tagline: 'AI video ads, ready for Google and Meta.',
    monthly: 59,
    cta: 'Start with Opus',
    features: [
      'Up to 10 video ads/month',
      'Generated from your approved ad copies',
      'Native, synchronized audio',
      'Video sizes and lengths ready for Google and Meta',
      'Basic creative templates',
      'Download and save',
      'Free account audit',
      'Email support'
    ]
  },
  {
    id: 'rainbow-opus',
    name: 'Rainbow + Opus',
    tagline: 'Static, animated and video creatives in one plan.',
    monthly: 99,
    featured: true,
    cta: 'Start with Rainbow + Opus',
    features: [
      'Up to 30 static ad creatives/month',
      'Up to 30 animated ad creatives/month',
      'Up to 10 video ads/month',
      'Native, synchronized audio on every video',
      'Basic creative templates',
      'Download and save',
      'Free account audit',
      'Email support'
    ]
  }
];

const fmt = (n) => `$${Math.round(n)}`;

function Check({ featured }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={`mt-[3px] h-[18px] w-[18px] shrink-0 ${featured ? 'text-[#7FE0A8]' : 'text-[#0A6F3F]'}`}
    >
      <circle cx="10" cy="10" r="9" fill="currentColor" fillOpacity="0.16" />
      <path d="M6 10.4l2.6 2.6L14 7.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function PricingSection() {
  const [yearly, setYearly] = useState(false);

  return (
    <section
      id="pricing"
      aria-labelledby="pricingHeading"
      className="bg-white pb-24 pt-[92px] text-gz-ink-head"
    >
      <div className="mx-auto w-full max-w-[1300px] px-[clamp(20px,3vw,40px)]">
        <div data-gsap="reveal" className="mx-auto flex max-w-[820px] flex-col items-center text-center">
          <span className="mb-[18px] inline-flex items-center rounded-full border border-gz-border-soft bg-white px-4 py-1.5 text-[13px] font-semibold text-gz-ink-head shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
            Pricing
          </span>
          <h2
            id="pricingHeading"
            className="break-words font-display text-[clamp(28px,3.4vw,46px)] font-bold leading-[1.2] tracking-[-0.015em]"
          >
            Simple plans for AI-made creatives
          </h2>
          <p className="mt-[18px] max-w-[620px] text-[clamp(16px,1.15vw,18px)] leading-[1.62] text-gz-ink-body">
            Pick Opus for video ads, or add Rainbow for static and animated creatives too.
          </p>

          {/* Billing switch */}
          <div className="mt-8 flex items-center gap-3.5">
            <span className={`text-[15px] font-semibold ${yearly ? 'text-gz-ink-body' : 'text-gz-ink-head'}`}>
              Monthly
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={yearly}
              aria-label="Bill yearly"
              onClick={() => setYearly((v) => !v)}
              className={`relative h-[30px] w-[54px] rounded-full transition-colors duration-200 ${
                yearly ? 'bg-gz-blue' : 'bg-gz-ink-body'
              }`}
            >
              <span
                className={`absolute left-[3px] top-[3px] h-6 w-6 rounded-full bg-white shadow transition-transform duration-200 ease-gz-out ${
                  yearly ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
            <span className={`text-[15px] font-semibold ${yearly ? 'text-gz-ink-head' : 'text-gz-ink-body'}`}>
              Yearly
            </span>
            <span className="rounded-full bg-[#E6F7EF] px-3 py-1 text-[12.5px] font-bold text-[#0A6F3F]">
              Save 25% on yearly
            </span>
          </div>
        </div>

        <div data-gsap="stagger-group" className="mx-auto mt-12 grid max-w-[900px] grid-cols-1 gap-6 md:grid-cols-2">
          {PLANS.map((plan) => {
            const discounted = plan.monthly * (1 - YEARLY_DISCOUNT);
            const yearlyTotal = discounted * 12;
            const f = plan.featured;
            return (
              <article
                key={plan.id}
                data-gsap="stagger-item"
                className={`relative flex flex-col rounded-[24px] border-2 p-8 ${
                  f
                    ? 'border-gz-dark bg-gz-dark text-white shadow-[0_24px_60px_rgba(16,24,39,0.28)]'
                    : 'border-gz-border-bento bg-gz-bento text-gz-ink-head shadow-bento'
                }`}
              >
                {f && (
                  <span className="absolute -top-3.5 left-8 rounded-full bg-grad-badge px-3.5 py-1 text-[12px] font-bold text-white">
                    Best value
                  </span>
                )}

                <h3 className="text-[22px] font-bold tracking-[-0.015em]">{plan.name}</h3>
                <p className={`mt-1.5 text-[15px] leading-[1.5] ${f ? 'text-gray-300' : 'text-gz-ink-body'}`}>
                  {plan.tagline}
                </p>

                <div className="mt-6 min-h-[96px]" aria-live="polite">
                  {yearly && (
                    <p className={`text-[16px] font-semibold line-through ${f ? 'text-gray-300' : 'text-gz-ink-body'}`}>
                      <span className="sr-only">Monthly price </span>
                      {fmt(plan.monthly)}/mo
                    </p>
                  )}
                  <p className="flex items-baseline gap-1.5">
                    <span className="font-display text-[48px] font-bold leading-none">
                      {fmt(yearly ? discounted : plan.monthly)}
                    </span>
                    <span className={`text-[16px] font-medium ${f ? 'text-gray-300' : 'text-gz-ink-body'}`}>/mo</span>
                  </p>
                  <p className={`mt-2 text-[13.5px] font-medium ${f ? 'text-gray-300' : 'text-gz-ink-body'}`}>
                    {yearly
                      ? `Billed yearly only, at ${fmt(yearlyTotal)}/year`
                      : 'Billed monthly'}
                  </p>
                </div>

                <a
                  href="https://www.growthz.ai/login"
                  className={`mt-6 inline-flex h-12 items-center justify-center rounded-full px-6 text-[15px] font-bold transition-[transform,background-color] duration-200 ease-gz-out active:scale-[0.97] ${
                    f
                      ? 'bg-white text-gz-ink-head hover:bg-gray-100'
                      : 'bg-gz-ink-head text-white hover:bg-gz-dark'
                  }`}
                >
                  {plan.cta}
                </a>

                <p className={`mb-3 mt-7 text-[13.5px] font-bold ${f ? 'text-white' : 'text-gz-ink-head'}`}>
                  What you get
                </p>
                <ul className="flex flex-col gap-3">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex gap-2.5 text-[15px] leading-[1.5]">
                      <Check featured={f} />
                      <span className={f ? 'text-gray-100' : 'text-gz-ink-strong'}>{feat}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        <p className="mx-auto mt-8 max-w-[640px] text-center text-[13.5px] leading-[1.6] text-gz-ink-body">
          Prices in USD. Yearly plans are billed once a year and save 25% versus paying monthly for 12 months. A 6-month minimum commitment applies.
        </p>
      </div>
    </section>
  );
}
