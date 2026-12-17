import { useState } from 'react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribedEmail, setSubscribedEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    setSubscribedEmail(trimmed);
    setEmail('');
  };

  return (
    <footer className="dark-focus border-t border-white/[0.09] bg-gz-footer pb-9 pt-[72px] text-gray-300">
      <div className="mx-auto w-full max-w-[1300px] px-[clamp(20px,3vw,40px)]">
        <div className="grid grid-cols-1 gap-9 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:gap-12">
          <div>
            <img
              src="/logo-wordmark.png"
              alt="growthZ.ai"
              width="400"
              height="80"
              className="mb-[18px] h-[26px] w-auto"
            />
            <p className="max-w-[360px] text-[14.5px] text-gray-300">
              Join our newsletter to stay up to date on features and releases.
            </p>

            <form onSubmit={handleSubmit} className="mt-4 flex max-w-[380px] gap-2.5">
              <label htmlFor="nlEmail" className="sr-only">
                Email address
              </label>
              <input
                id="nlEmail"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="h-11 min-w-0 flex-1 rounded-[10px] border border-white/20 bg-white/[0.03] px-3.5 text-[14px] text-white placeholder:text-gray-400"
              />
              <button
                type="submit"
                className="h-11 rounded-[10px] bg-gz-blue px-[18px] text-[14px] font-semibold text-white transition-[background-color,transform] duration-200 ease-gz-out hover:bg-gz-blue-hover active:scale-[0.97]"
              >
                Subscribe
              </button>
            </form>

            <p className="mt-2.5 max-w-[380px] text-xs leading-[1.5] text-gray-400">
              {subscribedEmail ? (
                `Thanks for subscribing (${subscribedEmail})! You're on the growthZ.ai release list.`
              ) : (
                <>
                  By subscribing, you agree to our{' '}
                  <a href="https://www.growthz.ai/privacy-policy" className="underline">
                    Privacy Policy
                  </a>{' '}
                  and consent to receive updates from our company.
                </>
              )}
            </p>
          </div>

          <div>
            <h3 className="mb-4 font-display text-[15px] font-bold text-white">Products</h3>
            <ul className="flex flex-col gap-[11px]">
              <li>
                <a href="https://www.growthz.ai/product/genius" className="text-[14.5px] text-gray-400 transition-colors hover:text-white">
                  Genius
                </a>
              </li>
              <li>
                <a href="https://www.growthz.ai/product/rainbow" className="text-[14.5px] text-gray-400 transition-colors hover:text-white">
                  Rainbow
                </a>
              </li>
              <li>
                <a href="#top" className="text-[14.5px] text-gray-400 transition-colors hover:text-white">
                  Opus
                </a>
              </li>
              <li>
                <a href="https://www.growthz.ai/product/wildcard" className="text-[14.5px] text-gray-400 transition-colors hover:text-white">
                  Wildcard
                </a>
              </li>
              <li>
                <a href="https://www.growthz.ai/product/thrive" className="text-[14.5px] text-gray-400 transition-colors hover:text-white">
                  Thrive
                </a>
              </li>
              <li>
                <a href="https://www.growthz.ai/product/hawkeye" className="text-[14.5px] text-gray-400 transition-colors hover:text-white">
                  Hawkeye
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-display text-[15px] font-bold text-white">Company</h3>
            <ul className="flex flex-col gap-[11px]">
              <li>
                <a href="https://www.growthz.ai/about" className="text-[14.5px] text-gray-400 transition-colors hover:text-white">
                  About Us
                </a>
              </li>
              <li>
                <a href="https://www.growthz.ai/partners" className="text-[14.5px] text-gray-400 transition-colors hover:text-white">
                  Our Partners
                </a>
              </li>
              <li>
                <a href="https://www.growthz.ai/contact" className="text-[14.5px] text-gray-400 transition-colors hover:text-white">
                  Get in touch
                </a>
              </li>
              <li>
                <a href="https://www.growthz.ai/pricing" className="text-[14.5px] text-gray-400 transition-colors hover:text-white">
                  Pricing
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-display text-[15px] font-bold text-white">Follow Us</h3>
            <ul className="flex flex-col gap-[11px]">
              <li>
                <a
                  href="https://www.instagram.com/growthz.ai"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[14.5px] text-gray-400 transition-colors hover:text-white"
                >
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href="https://www.linkedin.com/company/growthz-ai/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[14.5px] text-gray-400 transition-colors hover:text-white"
                >
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.09] pt-6 text-[13.5px] text-gray-400">
          <p>© 2026 growthZ. All rights reserved.</p>
          <div className="flex flex-wrap gap-[22px]">
            <a href="https://www.growthz.ai/privacy-policy" className="transition-colors hover:text-white">
              Privacy Policy
            </a>
            <a href="https://www.growthz.ai/tnc" className="transition-colors hover:text-white">
              Terms of Service
            </a>
            <a href="https://www.growthz.ai/cookies" className="transition-colors hover:text-white">
              Cookies Settings
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
