import { useState } from 'react';
import { FAQS } from '../data/opusContent';

export default function FaqSection() {
  const [openSet, setOpenSet] = useState(() => new Set([0]));
  const [showAll, setShowAll] = useState(false);

  const visibleFaqs = showAll ? FAQS : FAQS.slice(0, 4);

  const toggleItem = (index) => {
    setOpenSet((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  return (
    <section
      id="faq"
      aria-labelledby="faqHeading"
      className="dark-focus bg-gz-dark bg-[radial-gradient(circle_at_96%_8%,rgba(1,99,248,0.28)_0%,transparent_28%),radial-gradient(circle_at_4%_92%,rgba(1,99,248,0.26)_0%,transparent_28%)] pb-24 pt-[88px] text-white"
    >
      <div className="mx-auto w-full max-w-[1300px] px-[clamp(20px,3vw,40px)]">
        <div data-gsap="reveal" className="mx-auto flex max-w-[820px] flex-col items-center text-center">
          <h2
            id="faqHeading"
            className="break-words font-display text-[clamp(28px,3.4vw,46px)] font-bold leading-[1.2] tracking-[-0.015em] text-white"
          >
            FAQ&apos;s
          </h2>
        </div>

        <div data-gsap="reveal" className="mx-auto mt-11 flex max-w-[880px] flex-col gap-3.5">
          {visibleFaqs.map((item, idx) => {
            const isOpen = openSet.has(idx);
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-[14px] border border-white/[0.06] bg-gz-dark-elevated"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleItem(idx)}
                  className="flex w-full items-center justify-between gap-[18px] px-[26px] py-[22px] text-left text-[16.5px] font-semibold text-white"
                >
                  <span>{item.q}</span>
                  <span
                    aria-hidden="true"
                    className={`inline-grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-gz-blue-royal text-white transition-transform duration-200 ease-gz-out ${
                      isOpen ? 'rotate-90' : ''
                    }`}
                  >
                    <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                      <path
                        d="M7.5 5L12.5 10L7.5 15"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </button>

                {isOpen && (
                  <div className="px-[26px] pb-6 text-[15px] leading-[1.66] text-gray-300">
                    {item.a && <p>{item.a}</p>}
                    {item.intro && <p>{item.intro}</p>}
                    {item.bullets && (
                      <ul className="my-2.5 flex list-disc flex-col gap-1.5 pl-[18px]">
                        {item.bullets.map((b) => (
                          <li key={b.lead}>
                            <strong>{b.lead}</strong> {b.text}
                          </li>
                        ))}
                      </ul>
                    )}
                    {item.outro && <p>{item.outro}</p>}
                    {item.contactEmail && (
                      <p>
                        We are here to help! If you have additional questions, please feel free to email us at{' '}
                        <a href={`mailto:${item.contactEmail}`} className="underline">
                          {item.contactEmail}
                        </a>{' '}
                        and our team will provide a prompt and helpful response.
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-7 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="h-11 rounded-full border border-white/[0.18] bg-white/[0.06] px-6 text-[14px] font-semibold text-white transition-[background-color,transform] duration-200 ease-gz-out hover:bg-white/[0.13] active:scale-[0.97]"
          >
            {showAll ? 'Show Less' : 'Show More'}
          </button>
        </div>
      </div>
    </section>
  );
}
