import { useEffect, useRef, useState } from 'react';
import { PRODUCTS_MENU } from '../data/opusContent';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [ddOpen, setDdOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const ddRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onDocClick = (e) => {
      if (ddRef.current && !ddRef.current.contains(e.target)) {
        setDdOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDdOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-[90] text-white dark-focus">
      <div
        className={`pointer-events-none absolute inset-0 border-b border-white/[0.09] bg-gz-dark/95 backdrop-blur-[18px] transition-opacity duration-150 ${
          scrolled ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex h-[72px] w-full max-w-[1300px] items-center justify-between gap-6 px-[clamp(20px,3vw,40px)]">
        <a
          href="https://www.growthz.ai/"
          aria-label="growthZ.ai Home"
          className="inline-flex shrink-0 items-center transition-transform duration-150 ease-gz-out active:scale-[0.97]"
        >
          <img
            src="/logo-wordmark.png"
            alt="growthZ.ai"
            width="400"
            height="80"
            className="h-[26px] w-auto"
          />
        </a>

        <nav
          aria-label="Primary"
          className={
            mobileOpen
              ? 'fixed inset-x-4 top-[72px] flex flex-col items-stretch gap-2 rounded-[18px] border border-white/[0.18] bg-gz-dark/[0.98] p-[18px] shadow-[0_24px_60px_rgba(0,0,0,0.5)] md:static md:flex-row md:items-center md:gap-8 md:border-0 md:bg-transparent md:p-0 md:shadow-none'
              : 'hidden items-center gap-8 md:flex'
          }
        >
          <div className="relative" ref={ddRef}>
            <button
              type="button"
              aria-expanded={ddOpen}
              aria-controls="productsMenu"
              onClick={() => setDdOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-0.5 py-2 text-[15px] font-medium text-white/[0.88] transition-colors duration-200 hover:text-white"
            >
              <span>Products</span>
              <svg
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
                className={`h-3.5 w-3.5 transition-transform duration-200 ease-gz-out ${
                  ddOpen ? 'rotate-180' : ''
                }`}
              >
                <path
                  d="M5 7.5L10 12.5L15 7.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <div
              id="productsMenu"
              role="menu"
              aria-label="growthZ.ai Products"
              className={`${
                ddOpen
                  ? 'grid opacity-100 pointer-events-auto md:-translate-x-1/2 md:translate-y-0'
                  : 'hidden md:grid opacity-0 pointer-events-none md:-translate-x-1/2 md:translate-y-1.5'
              } mt-1.5 w-full grid-cols-1 gap-2 rounded-[20px] border border-white/[0.18] bg-gz-dark/[0.97] p-[18px] shadow-[0_28px_70px_rgba(0,0,0,0.52)] backdrop-blur-[22px] transition-[opacity,transform] duration-200 ease-gz-out md:absolute md:left-1/2 md:top-[calc(100%+10px)] md:mt-0 md:w-[min(640px,92vw)] md:grid-cols-2`}
            >
              {PRODUCTS_MENU.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  role="menuitem"
                  onClick={() => {
                    setDdOpen(false);
                    setMobileOpen(false);
                  }}
                  className={`flex flex-col gap-[3px] rounded-xl px-[13px] py-[11px] transition-colors duration-150 ${
                    item.active
                      ? 'border border-gz-blue/[0.36] bg-gz-blue/[0.16]'
                      : 'hover:bg-white/[0.06]'
                  }`}
                >
                  <span className="flex items-center gap-2 text-[14px] font-semibold text-white">
                    {item.name}
                    {item.tag && (
                      <span className="rounded-full bg-grad-badge px-2 py-[1px] text-[11px] font-semibold text-white">
                        {item.tag}
                      </span>
                    )}
                  </span>
                  <span className="text-[12.5px] leading-[1.4] text-gray-400">
                    {item.desc}
                  </span>
                </a>
              ))}
            </div>
          </div>

          <a
            href="https://www.growthz.ai/partners"
            className="inline-flex items-center px-0.5 py-2 text-[15px] font-medium text-white/[0.88] transition-colors duration-200 hover:text-white"
          >
            Partners
          </a>
          <a
            href="https://www.growthz.ai/pricing"
            className="inline-flex items-center px-0.5 py-2 text-[15px] font-medium text-white/[0.88] transition-colors duration-200 hover:text-white"
          >
            Pricing
          </a>
          <a
            href="https://www.growthz.ai/blog"
            className="inline-flex items-center px-0.5 py-2 text-[15px] font-medium text-white/[0.88] transition-colors duration-200 hover:text-white"
          >
            Blogs
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="https://www.growthz.ai/login"
            className="inline-flex h-10 items-center justify-center rounded-full border-[1.5px] border-white/[0.24] px-[22px] text-[14.5px] font-medium text-white transition-[background-color,border-color,transform] duration-200 ease-gz-out hover:border-white/[0.42] hover:bg-white/[0.09] active:scale-[0.97]"
          >
            Login
          </a>
          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-grid h-10 w-10 place-items-center rounded-[10px] border border-white/[0.18] md:hidden"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
