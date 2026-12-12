import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { DISCORD_INVITE_URL, PageId } from './Navbar';

interface CapabilitiesSectionProps {
  onNavigate: (page: PageId) => void;
}

const FEATURES = [
  {
    title: 'Near 100% Accuracy',
    body: 'Built to complete all of your sparx homework easily.',
  },
  {
    title: 'Automatic Bookwork Handling',
    body: 'Keeps track of every bookworks and puts them in a pdf you can later download.',
  },
  {
    title: '1-Day Free Trial, £6 One-Time After',
    body: 'Start with a full 1 day free trial before spending anything. Once your 1-day trial ends, a single £6 one time payment can allow you to use it forever again',
  },
  {
    title: 'Very Responsive Support',
    body: 'Everything runs through our Discord community. If you need help getting started, activating your trial, or fixing a tricky task, support staff reply fast.',
  },
];

export function CapabilitiesSection({ onNavigate }: CapabilitiesSectionProps) {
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
            Zenon Features · Built for Sparx
          </p>
          <h1 className="mt-3.5 text-balance text-3xl font-bold tracking-tight text-[#FFFFFF] drop-shadow-sm sm:mt-4 sm:text-5xl">
            Straightforward, accurate, and supported.
          </h1>
          <p className="mt-3.5 text-base leading-relaxed text-[#E9F0EA] drop-shadow-sm sm:mt-4">
            No bloated setup or monthly subscriptions. Use Zenon for a whole day for free, see the
            results yourself, and pay £6 once if you want to keep it.
          </p>
        </motion.div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:mt-10 sm:gap-6 md:grid-cols-2">
          {FEATURES.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.42,
                delay: 0.08 * index,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={{ y: -4, scale: 1.01 }}
              className="rounded-2xl border border-white/15 bg-[#0D130F]/75 p-6 backdrop-blur-md transition-colors hover:border-white/30 sm:p-7"
            >
              <h2 className="text-lg font-semibold text-[#FFFFFF] sm:text-xl">{feature.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#D1DBD3] sm:text-base">
                {feature.body}
              </p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 flex flex-col gap-3.5 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
        >
          <motion.a
            whileHover={{ y: -2, scale: 1.01 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 400, damping: 24 }}
            href={DISCORD_INVITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#F2B432] px-6 py-3.5 text-sm font-semibold text-[#090A0D] hover:bg-[#F7C65E] transition-colors duration-150 whitespace-nowrap shrink-0 sm:w-auto"
          >
            <span>Start 1-Day Free Trial</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </motion.a>

          <motion.button
            whileHover={{ y: -2, scale: 1.01 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 400, damping: 24 }}
            type="button"
            onClick={() => onNavigate('pricing')}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-white/25 bg-[#0D130F]/75 px-6 py-3.5 text-sm font-medium text-[#FFFFFF] backdrop-blur-md hover:border-white/40 hover:bg-[#0D130F]/90 transition-colors duration-150 whitespace-nowrap shrink-0 sm:w-auto"
          >
            <span>View £6 Pricing</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
