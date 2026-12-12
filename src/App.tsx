import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { useEffect, useState } from 'react';
import featuresForestBackdrop from './assets/images/zenon_nature_backdrop_1797074555010.webp';
import homeMountainBackdrop from './assets/images/zenon_mountains_backdrop_1797074635717.webp';
import pricingLakeBackdrop from './assets/images/zenon_lake_backdrop_1797074808124.webp';
import supportWaterfallBackdrop from './assets/images/zenon_waterfall_backdrop_1797074808677.webp';
import faqNightPeaksBackdrop from './assets/images/zenon_night_peaks_backdrop_1797074808108.webp';
import { CapabilitiesSection } from './components/CapabilitiesSection';
import { Footer } from './components/Footer';
import { DISCORD_INVITE_URL, Navbar, PageId } from './components/Navbar';
import { PricingSection } from './components/PricingSection';
import { FaqPage, SupportPage } from './components/SupportFaqSection';

const PAGE_BACKGROUNDS: Record<PageId, string> = {
  home: homeMountainBackdrop,
  features: featuresForestBackdrop,
  pricing: pricingLakeBackdrop,
  support: supportWaterfallBackdrop,
  faq: faqNightPeaksBackdrop,
};

const VALID_PAGES: PageId[] = ['home', 'features', 'pricing', 'support', 'faq'];

const PAGE_META: Record<PageId, { title: string; description: string }> = {
  home: {
    title: 'Zenon — Finish Sparx homework in minutes, not hours.',
    description:
      'Zenon completes your Sparx homework with near 100% accuracy and saves bookwork into a downloadable PDF. 1-day free trial, then £6 one-time payment — backed by fast Discord support.',
  },
  features: {
    title: 'Features — Zenon Sparx Autocompleter',
    description:
      'Near 100% Sparx accuracy, downloadable bookwork PDFs, 1-day free trial, and fast Discord support.',
  },
  pricing: {
    title: 'Pricing — 1-Day Free Trial & £6 One-Time | Zenon',
    description:
      'Try Zenon free for 24 hours with no card needed, then pay £6 once to unlock lifetime Sparx access.',
  },
  support: {
    title: 'Support — Zenon Discord Community',
    description:
      'Get fast help from Zenon support staff and setup guides directly inside our Discord server.',
  },
  faq: {
    title: 'FAQ — Zenon Sparx Autocompleter',
    description:
      'Answers about the 1-day free trial, £6 one-time payment, bookwork checks, and Discord support.',
  },
};

function getPageFromHash(): PageId {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.replace('#', '') as PageId;
  return VALID_PAGES.includes(hash) ? hash : 'home';
}

export function App() {
  const [activePage, setActivePage] = useState<PageId>(getPageFromHash);

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(getPageFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Preload secondary page backdrops quietly after first paint so tab switching is instant
  useEffect(() => {
    const timer = window.setTimeout(() => {
      Object.values(PAGE_BACKGROUNDS).forEach((src) => {
        const img = new Image();
        img.src = src;
      });
    }, 300);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const meta = PAGE_META[activePage];
    document.title = meta.title;
    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector<HTMLMetaElement>(selector);
      if (el) el.content = content;
    };
    setMeta('meta[name="description"]', meta.description);
    setMeta('meta[property="og:title"]', meta.title);
    setMeta('meta[property="og:description"]', meta.description);
    setMeta('meta[name="twitter:title"]', meta.title);
    setMeta('meta[name="twitter:description"]', meta.description);
    setMeta('meta[property="og:url"]', window.location.href);
  }, [activePage]);

  const handleNavigate = (page: PageId) => {
    if (page === activePage) return;
    setActivePage(page);
    if (window.location.hash !== `#${page}`) {
      window.history.pushState(null, '', `#${page}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="relative flex min-h-screen flex-col text-[#F4F5F7]">
        {/* Fast compressed full-bleed nature backdrop */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#10151C]">
          <AnimatePresence mode="sync">
            <motion.img
              key={activePage}
              src={PAGE_BACKGROUNDS[activePage]}
              alt=""
              loading="eager"
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          </AnimatePresence>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-black/28 via-black/38 to-[#090D0A]/62"
          />
        </div>

        <Navbar activePage={activePage} onNavigate={handleNavigate} />

        <main className="relative z-10 flex flex-1 flex-col justify-center">
          <AnimatePresence mode="wait">
            {activePage === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              >
                <section className="py-8 sm:py-10 md:py-12">
                  <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
                    <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
                      <div className="lg:col-span-8">
                        <motion.p
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.28, delay: 0.03, ease: [0.16, 1, 0.3, 1] }}
                          className="text-xs font-medium text-[#E5ECE7] drop-shadow-sm"
                        >
                          Sparx Homework Autocompleter · 1-Day Free Trial · £6 One-Time
                        </motion.p>

                        <motion.h1
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.32, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                          className="mt-3 text-balance text-3xl font-bold leading-[1.1] tracking-tight text-[#FFFFFF] drop-shadow-sm sm:mt-4 sm:text-5xl lg:text-[3.5rem]"
                        >
                          Finish Sparx homework in minutes, not hours.
                        </motion.h1>

                        <motion.p
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.32, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                          className="mt-4 max-w-2xl text-sm leading-relaxed text-[#EFF4F0] drop-shadow-sm sm:text-base md:text-lg"
                        >
                          Zenon completes Sparx homework with near 100% accuracy and handles
                          bookwork automatically. Start with a 1-day free trial, then pay £6 once
                          for permanent access—backed by fast Discord support.
                        </motion.p>

                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.32, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                          className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
                        >
                          <motion.a
                            whileHover={{ y: -1 }}
                            whileTap={{ scale: 0.98 }}
                            href={DISCORD_INVITE_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#F2B432] px-5 py-3 text-sm font-semibold text-[#090A0D] hover:bg-[#F7C65E] transition-colors duration-150 whitespace-nowrap shrink-0 sm:w-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2B432]"
                          >
                            <span>Start 1-Day Free Trial</span>
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                          </motion.a>

                          <motion.button
                            whileHover={{ y: -1 }}
                            whileTap={{ scale: 0.98 }}
                            type="button"
                            onClick={() => handleNavigate('pricing')}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/25 bg-[#0D130F]/70 px-5 py-3 text-sm font-medium text-[#FFFFFF] backdrop-blur-md hover:border-white/40 hover:bg-[#0D130F]/85 transition-colors duration-150 whitespace-nowrap shrink-0 sm:w-auto"
                          >
                            <span>See £6 Pricing</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </motion.button>
                        </motion.div>
                      </div>

                      {/* Desktop Brand Mark Showcase (compact hidden on small mobile to avoid duplicate giant logo) */}
                      <motion.div
                        initial={{ opacity: 0, scale: 0.96, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                        whileHover={{ y: -4 }}
                        className="hidden lg:col-span-4 lg:flex lg:justify-end"
                      >
                        <div className="w-full max-w-[280px] overflow-hidden rounded-2xl border border-white/20 bg-[#0D130F]/60 p-3.5 backdrop-blur-md">
                          <img
                            src="/assets/aistudio/Untitled_design__1__951a8bf5.png"
                            alt="Zenon brand emblem"
                            className="aspect-square w-full rounded-xl object-cover"
                          />
                        </div>
                      </motion.div>
                    </div>

                    {/* Key facts row */}
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.32, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="mt-8 grid grid-cols-1 divide-y divide-white/12 rounded-2xl border border-white/15 bg-[#0D130F]/70 p-5 backdrop-blur-md sm:mt-10 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:p-6"
                    >
                      <button
                        type="button"
                        onClick={() => handleNavigate('features')}
                        className="pb-3.5 text-left transition-transform duration-150 hover:-translate-y-0.5 sm:pb-0 sm:pr-6"
                      >
                        <p className="font-mono text-xl font-bold tabular-nums text-[#FFFFFF] sm:text-2xl">
                          Near 100%
                        </p>
                        <p className="mt-1 text-xs text-[#D5DDD7]">
                          Question accuracy across Sparx topics →
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNavigate('pricing')}
                        className="py-3.5 text-left transition-transform duration-150 hover:-translate-y-0.5 sm:px-6 sm:py-0"
                      >
                        <p className="font-mono text-xl font-bold tabular-nums text-[#FFFFFF] sm:text-2xl">
                          1-Day Trial
                        </p>
                        <p className="mt-1 text-xs text-[#D5DDD7]">
                          Try Zenon free for 24 hours first →
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNavigate('pricing')}
                        className="pt-3.5 text-left transition-transform duration-150 hover:-translate-y-0.5 sm:pl-6 sm:pt-0"
                      >
                        <p className="font-mono text-xl font-bold tabular-nums text-[#F2B432] sm:text-2xl">
                          £6 One-Time
                        </p>
                        <p className="mt-1 text-xs text-[#D5DDD7]">
                          Pay once after trial ends, keep forever →
                        </p>
                      </button>
                    </motion.div>
                  </div>
                </section>
              </motion.div>
            )}

            {activePage === 'features' && (
              <motion.div
                key="features"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              >
                <CapabilitiesSection onNavigate={handleNavigate} />
              </motion.div>
            )}

            {activePage === 'pricing' && (
              <motion.div
                key="pricing"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              >
                <PricingSection />
              </motion.div>
            )}

            {activePage === 'support' && (
              <motion.div
                key="support"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              >
                <SupportPage onNavigate={handleNavigate} />
              </motion.div>
            )}

            {activePage === 'faq' && (
              <motion.div
                key="faq"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              >
                <FaqPage />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <div className="relative z-10">
          <Footer onNavigate={handleNavigate} />
        </div>
      </div>
    </MotionConfig>
  );
}

export default App;
