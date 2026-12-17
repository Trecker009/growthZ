import { useRef, useState } from 'react';
import HeroSilkCanvas from './HeroSilkCanvas';
import VideoArcCarousel from './VideoArcCarousel';

const DEFAULT_INFO =
  'Drop your Website, Google Play Store, or Apple App Store link to generate your AI video automatically.';

export default function HeroSection({ films, viewerOpen, onOpenFilm }) {
  const [urlValue, setUrlValue] = useState('');
  const [infoMsg, setInfoMsg] = useState(DEFAULT_INFO);
  const [isStatus, setIsStatus] = useState(false);
  const inputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    let raw = urlValue.trim();
    if (!raw) {
      inputRef.current?.focus();
      setIsStatus(true);
      setInfoMsg('Please paste a Website, Google Play Store, or Apple App Store link to start generating.');
      return;
    }

    if (!/^https?:\/\//i.test(raw)) {
      raw = `https://${raw}`;
    }

    let parsed;
    try {
      parsed = new URL(raw);
      if (!parsed.hostname.includes('.')) throw new Error('Invalid host');
    } catch {
      inputRef.current?.focus();
      setIsStatus(true);
      setInfoMsg('Enter a valid Website URL, Google Play Store link, or Apple App Store link.');
      return;
    }

    const host = parsed.hostname.toLowerCase();
    let sourceType = 'Website';
    if (host.includes('play.google.com')) {
      sourceType = 'Google Play Store';
    } else if (host.includes('apps.apple.com') || host.includes('itunes.apple.com')) {
      sourceType = 'Apple App Store';
    }

    setIsStatus(true);
    setInfoMsg(`${sourceType} link ready (${parsed.hostname}) — connecting to Opus AI Video Generator...`);

    setTimeout(() => {
      window.location.href = `https://www.growthz.ai/login?product=opus&url=${encodeURIComponent(parsed.href)}`;
    }, 650);
  };

  return (
    <section
      aria-labelledby="heroHeading"
      className="dark-focus relative flex min-h-[min(820px,100svh)] flex-col justify-center gap-5 overflow-clip bg-gz-hero bg-hero-flow pb-[34px] pt-[96px] text-white"
    >
      <HeroSilkCanvas />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(60%_42%_at_50%_24%,rgba(6,10,20,0.26)_0%,transparent_100%),linear-gradient(180deg,rgba(6,10,20,0.42)_0%,rgba(6,10,20,0)_24%,rgba(6,10,20,0)_78%,rgba(7,11,20,0.56)_100%)]"
      />

      {/* Centered Hero Copy + URL Generator Input Frame */}
      <div className="relative z-[3] mx-auto flex w-full max-w-[820px] flex-col items-center px-[clamp(20px,3vw,40px)] text-center">
        <h1
          id="heroHeading"
          data-gsap="hero-item"
          className="min-w-0 break-words font-display text-[clamp(36px,4.3vw,60px)] font-bold leading-[1.14] tracking-[-0.02em] text-white"
        >
          Generate Professional
          <br />
          Videos in Seconds
        </h1>

        <p
          data-gsap="hero-item"
          className="mt-3.5 max-w-[590px] text-[clamp(15.5px,1.18vw,17.5px)] font-normal leading-[1.54] text-[#F5F5F7]/[0.84]"
        >
          With Opus, you can generate high-quality, AI-powered videos in just minutes—no video producing or editing skills needed.
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          data-gsap="hero-item"
          className="mt-[22px] flex w-full max-w-[650px] flex-col items-center"
        >
          <div className="group flex w-full flex-wrap items-center gap-2.5 rounded-[20px] border-[1.5px] border-white/[0.28] bg-[#090E1C]/[0.68] p-2.5 shadow-[0_18px_44px_rgba(3,6,18,0.44)] backdrop-blur-[18px] transition-[border-color,box-shadow,background-color] duration-200 focus-within:border-white/[0.68] focus-within:bg-[#090E1C]/[0.84] focus-within:shadow-[0_0_0_4px_rgba(1,95,248,0.28),0_22px_50px_rgba(3,6,18,0.54)] md:flex-nowrap md:rounded-full md:py-1.5 md:pl-[18px] md:pr-1.5">
            <span className="inline-grid shrink-0 place-items-center text-[#F5F5F7]/[0.72]" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" className="h-[19px] w-[19px]">
                <path
                  d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>

            <label htmlFor="heroUrlInput" className="sr-only">
              Website, Google Play Store, or Apple App Store link
            </label>
            <input
              ref={inputRef}
              id="heroUrlInput"
              type="url"
              value={urlValue}
              onChange={(e) => setUrlValue(e.target.value)}
              placeholder="Paste your website, Google Play Store, or App Store link..."
              autoComplete="url"
              required
              className="h-11 min-w-0 flex-1 border-0 bg-transparent text-[15px] font-medium text-white placeholder:text-[#F5F5F7]/[0.54] focus:outline-none"
            />

            <button
              type="submit"
              className="group/btn inline-flex h-[46px] w-full shrink-0 items-center justify-between gap-2.5 whitespace-nowrap rounded-full bg-white pl-5 pr-1.5 text-[14.5px] font-bold text-gz-ink-head shadow-[0_8px_24px_rgba(0,0,0,0.28)] transition-[transform,box-shadow] duration-200 ease-gz-out hover:-translate-y-[1px] hover:shadow-[0_12px_30px_rgba(1,95,248,0.36)] active:scale-[0.97] md:w-auto md:justify-center"
            >
              <span>Generate Video</span>
              <span
                aria-hidden="true"
                className="inline-grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-grad-badge text-white transition-transform duration-200 ease-gz-out group-hover/btn:rotate-12 group-hover/btn:scale-[1.04]"
              >
                <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                  <path
                    d="M6 14L14 6M14 6H7.5M14 6V12.5"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </button>
          </div>

          <p
            id="heroUrlInfo"
            className={`mt-2.5 inline-flex items-center justify-center gap-[7px] text-[13px] leading-[1.45] ${
              isStatus ? 'font-semibold text-white' : 'text-[#F5F5F7]/80'
            }`}
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-[15px] w-[15px] shrink-0 text-[#F5F5F7]/[0.72]">
              <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.6" />
              <path d="M10 9v4.5M10 6.5h.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <span>{infoMsg}</span>
          </p>
        </form>
      </div>

      {/* 3D Curved All-Playing Live Video Arc */}
      <div data-gsap="hero-item" className="w-full">
        <VideoArcCarousel
          films={films}
          viewerOpen={viewerOpen}
          onOpenFilm={onOpenFilm}
        />
      </div>
    </section>
  );
}
