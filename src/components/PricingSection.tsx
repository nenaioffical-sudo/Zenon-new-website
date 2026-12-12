import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { DISCORD_INVITE_URL } from './Navbar';

export function PricingSection() {
  const [copied, setCopied] = useState(false);

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(DISCORD_INVITE_URL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="py-10 sm:py-14">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl"
        >
          <p className="text-xs font-medium text-[#E5ECE7] drop-shadow-sm sm:text-sm">
            Simple Pricing · 24-Hour Free Trial · £6 One-Time
          </p>
          <h1 className="mt-3.5 text-balance text-3xl font-bold tracking-tight text-[#FFFFFF] drop-shadow-sm sm:mt-4 sm:text-5xl">
            Try it free for 1 day. Keep it forever for £6.
          </h1>
          <p className="mt-3.5 text-base leading-relaxed text-[#E9F0EA] drop-shadow-sm sm:mt-4">
            Test Zenon on real Sparx homework for 24 hours first. Once your 1-day free trial ends,
            a single £6 payment unlocks permanent access with zero monthly fees.
          </p>
        </motion.div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:mt-10 lg:grid-cols-2 lg:items-stretch">
          {/* Card 1: 1-Day Free Trial */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -4 }}
            className="flex flex-col justify-between rounded-2xl border border-white/15 bg-[#0D130F]/75 p-6 backdrop-blur-md transition-colors hover:border-white/30 sm:p-8"
          >
            <div>
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-xl font-bold text-[#FFFFFF] sm:text-2xl">1-Day Free Trial</h2>
                <span className="text-xs font-medium text-[#CBD4CD]">24 Hours</span>
              </div>

              <div className="mt-5 flex items-baseline gap-2">
                <span className="font-display text-4xl font-bold tracking-tight tabular-nums text-[#FFFFFF] sm:text-5xl">
                  £0
                </span>
                <span className="text-sm text-[#CBD4CD]">for 24 hours</span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#D1DBD3] sm:text-base">
                Full access to Zenon for one full day.You can start using it instanly.
              </p>

              <ul className="mt-6 space-y-3.5 border-t border-white/12 pt-6 text-sm text-[#E5EBE6]">
                <li className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#CBD4CD]" aria-hidden="true" />
                  <span>Full autocompleter access for 24 hours</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#CBD4CD]" aria-hidden="true" />
                  <span>Automatic bookwork code logging included</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#CBD4CD]" aria-hidden="true" />
                  <span> Help from the bot or support staff in Discord</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#CBD4CD]" aria-hidden="true" />
                  <span>No Card needed for the free trial, click one button and you have it.</span>
                </li>
              </ul>
            </div>

            <div className="mt-7 sm:mt-8">
              <motion.a
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                href={DISCORD_INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/8 px-5 py-3.5 text-sm font-semibold text-[#FFFFFF] hover:border-white/35 hover:bg-white/14 transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <span>Claim 1-Day Trial in Discord</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </motion.a>
            </div>
          </motion.div>

          {/* Card 2: £6 One-Time Lifetime */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -4 }}
            className="flex flex-col justify-between rounded-2xl border border-[#F2B432]/60 bg-[#0E1410]/82 p-6 backdrop-blur-md transition-colors hover:border-[#F2B432] sm:p-8"
          >
            <div>
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-xl font-bold text-[#FFFFFF] sm:text-2xl">Lifetime Access</h2>
                <span className="text-xs font-semibold text-[#F2B432]">One-Time Payment</span>
              </div>

              <div className="mt-5 flex items-baseline gap-2">
                <span className="font-display text-4xl font-bold tracking-tight tabular-nums text-[#FFFFFF] sm:text-5xl">
                  £6
                </span>
                <span className="text-sm text-[#CBD4CD]">paid once · no subscription</span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#DCE3DD] sm:text-base">
                After your 1-day free trial finishes, pay £6 once to unlock Zenon permanently for
                every Compulsory, XP Boost, and Target homework.
              </p>

              <ul className="mt-6 space-y-3.5 border-t border-white/12 pt-6 text-sm text-[#F4F5F7]">
                <li className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F2B432]" aria-hidden="true" />
                  <span>Unlimited Sparx tasks with near 100% accuracy</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F2B432]" aria-hidden="true" />
                  <span>Automatic bookwork logging & smooth completion</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F2B432]" aria-hidden="true" />
                  <span>Priority Discord support & future Sparx updates</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F2B432]" aria-hidden="true" />
                  <span>One-time £6 checkout — never pay monthly</span>
                </li>
              </ul>
            </div>

            <div className="mt-7 flex flex-col gap-3.5 sm:mt-8 sm:flex-row">
              <motion.a
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                href={DISCORD_INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#F2B432] px-5 py-3.5 text-sm font-semibold text-[#090A0D] hover:bg-[#F7C65E] transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <span>Get Zenon in Discord</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </motion.a>
              <motion.button
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                type="button"
                onClick={handleCopyInvite}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/8 px-5 py-3.5 text-sm font-medium text-[#F4F5F7] hover:border-white/35 hover:bg-white/14 transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[#F2B432]" aria-hidden="true" />
                    <span>Invite Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy Invite</span>
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>
        </div>

        {/* Clean 3-step activation strip */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 grid grid-cols-1 divide-y divide-white/12 rounded-2xl border border-white/14 bg-[#0D130F]/72 p-6 backdrop-blur-md sm:mt-7 md:grid-cols-3 md:divide-x md:divide-y-0 md:p-7"
        >
          <div className="pb-4 md:pb-0 md:pr-6">
            <p className="font-mono text-xs tabular-nums text-[#F2B432]">01. Join Discord</p>
            <p className="mt-1.5 text-sm font-semibold text-[#FFFFFF]">Enter the Zenon server</p>
            <p className="mt-1 text-xs leading-relaxed text-[#CBD4CD]">
              Use discord.gg/JKBpKrTXcM to start now.
            </p>
          </div>
          <div className="py-4 md:px-6 md:py-0">
            <p className="font-mono text-xs tabular-nums text-[#F2B432]">02. Start Free Trial</p>
            <p className="mt-1.5 text-sm font-semibold text-[#FFFFFF]">
              Use Zenon free for 24 hours
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#CBD4CD]">
              Clear homework easy.
            </p>
          </div>
          <div className="pt-4 md:pl-6 md:pt-0">
            <p className="font-mono text-xs tabular-nums text-[#F2B432]">03. £6 One-Time Unlock</p>
            <p className="mt-1.5 text-sm font-semibold text-[#FFFFFF]">Purchase when trial ends</p>
            <p className="mt-1 text-xs leading-relaxed text-[#CBD4CD]">
              Once the 1-day trial ends, pay £6 once to unlock Zenon permanently.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
