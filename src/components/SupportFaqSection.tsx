import { ArrowRight, ArrowUpRight, Check, Copy, Minus, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { DISCORD_INVITE_URL, PageId } from './Navbar';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How does the 1-day free trial work?',
    answer:
      'Your 24-hour free trial starts once you activate Zenon. You get full access to complete Sparx tasks and test the accuracy for yourself. When the 1-day trial ends, you simply buy the £6 one-time license to use it again.',
  },
  {
    question: 'Is £6 really a one-time payment?',
    answer:
      'Yes. You pay £6 once and keep access without monthly renewals, hidden tiers, or surprise charges.',
  },
  {
    question: 'How accurate is Zenon on tricky Sparx questions?',
    answer:
      'Zenon achieves near 100% accuracy across algebra, number, geometry, and statistics by checking exact fractional, surd, and rounding formats before submitting.',
  },
  {
    question: 'What happens when Sparx asks for a Bookwork Check?',
    answer:
      'Zenon logs every bookwork code and its matching answer automatically into a downloadable PDF as you go, so you always have the exact answer ready when Sparx pops up a bookwork check.',
  },
  {
    question: 'What if I need help setting it up or hit a weird question?',
    answer:
      'Join our Discord server at discord.gg/pmruy8kXeu. Our support team responds quickly to setup questions, license activation, and any Sparx edge cases.',
  },
];

export function SupportPage({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(DISCORD_INVITE_URL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="py-8 sm:py-10 md:py-12">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="text-xs font-medium text-[#E5ECE7] drop-shadow-sm">
            Zenon Support · Active Discord Team
          </p>
          <h1 className="mt-3 text-balance text-3xl font-bold tracking-tight text-[#FFFFFF] drop-shadow-sm sm:mt-4 sm:text-5xl">
            Fast, human support whenever you need it.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#E9F0EA] drop-shadow-sm sm:mt-4 sm:text-base">
            Good support matters when homework deadlines are close. Our Discord server is where
            you claim your 1-day free trial, unlock your £6 lifetime key, and get direct help from
            real support staff.
          </p>
        </motion.div>

        <div className="mt-7 grid grid-cols-1 gap-5 sm:mt-9 sm:gap-6 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between rounded-2xl border border-[#F2B432]/50 bg-[#0D130F]/78 p-6 backdrop-blur-md sm:p-8 lg:col-span-6"
          >
            <div>
              <p className="text-xs font-semibold text-[#F2B432]">Official Discord Server</p>
              <h2 className="mt-2 text-xl font-bold text-[#FFFFFF] sm:text-2xl">
                Join the Zenon Discord Community
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#D1DBD3]">
                Open a ticket for setup walkthroughs, trial activation, £6 lifetime key checkout,
                or reporting an unusual Sparx layout.
              </p>

              <div className="mt-5 rounded-xl border border-white/15 bg-black/30 p-3.5 sm:p-4">
                <p className="text-xs text-[#B8C2BA]">Invite URL</p>
                <p className="mt-1 font-mono text-sm text-[#FFFFFF] break-all">
                  https://discord.gg/pmruy8kXeu
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <motion.a
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                href={DISCORD_INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#F2B432] px-5 py-3 text-xs font-semibold text-[#090A0D] hover:bg-[#F7C65E] transition-colors duration-150 whitespace-nowrap shrink-0 sm:w-auto"
              >
                <span>Join Discord Server</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </motion.a>

              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={handleCopy}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/20 bg-white/8 px-4 py-3 text-xs font-medium text-[#F4F5F7] hover:border-white/35 hover:bg-white/14 transition-colors duration-150 whitespace-nowrap shrink-0 sm:w-auto"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#F2B432]" aria-hidden="true" />
                    <span>Invite Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy Invite</span>
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between rounded-2xl border border-white/15 bg-[#0D130F]/72 p-6 backdrop-blur-md sm:p-8 lg:col-span-6"
          >
            <div className="divide-y divide-white/12">
              <div className="pb-4">
                <h3 className="text-base font-semibold text-[#FFFFFF]">Setup & Trial Help</h3>
                <p className="mt-1.5 text-sm text-[#D1DBD3]">
                  First time using Zenon? Our team walks you through activating your 1-day free
                  trial step by step.
                </p>
              </div>
              <div className="py-4">
                <h3 className="text-base font-semibold text-[#FFFFFF]">Quick Question Fixes</h3>
                <p className="mt-1.5 text-sm text-[#D1DBD3]">
                  Spot a weird question format? Drop a screenshot in Discord and we sort it quickly.
                </p>
              </div>
              <div className="pt-4">
                <h3 className="text-base font-semibold text-[#FFFFFF]">
                  Included for Trial & Lifetime
                </h3>
                <p className="mt-1.5 text-sm text-[#D1DBD3]">
                  Full Discord support is included during your 24-hour trial and after your £6
                  one-time upgrade.
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-white/12 pt-4">
              <button
                type="button"
                onClick={() => onNavigate('faq')}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#F2B432] hover:underline underline-offset-4"
              >
                <span>Browse Frequently Asked Questions</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <section className="py-8 sm:py-10 md:py-12">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-xs font-medium text-[#E5ECE7] drop-shadow-sm">
              Frequently Asked Questions
            </p>
            <h1 className="mt-3 text-balance text-3xl font-bold tracking-tight text-[#FFFFFF] drop-shadow-sm sm:mt-4 sm:text-4xl">
              Clear answers before you start.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#DCE5DE] drop-shadow-sm sm:mt-4">
              Everything you need to know about the 1-day free trial, the £6 one-time payment,
              accuracy, and Discord support.
            </p>

            <motion.a
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              href={DISCORD_INVITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#F2B432] px-5 py-3 text-xs font-semibold text-[#090A0D] hover:bg-[#F7C65E] transition-colors duration-150 whitespace-nowrap shrink-0 sm:w-auto"
            >
              <span>Still have a question? Join Discord</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </motion.a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl border border-white/15 bg-[#0D130F]/75 px-5 backdrop-blur-md sm:px-6 lg:col-span-7"
          >
            <div className="divide-y divide-white/12">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div key={item.question} className="py-4 sm:py-5">
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2B432]"
                    >
                      <span className="text-sm font-semibold text-[#FFFFFF] sm:text-base">
                        {item.question}
                      </span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/20 text-[#DCE3DD]">
                        {isOpen ? (
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.p
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                          className="mt-2.5 pr-6 text-sm leading-relaxed text-[#CBD4CD] sm:mt-3 sm:pr-10"
                        >
                          {item.answer}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
