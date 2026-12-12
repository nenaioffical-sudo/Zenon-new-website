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
    <section className="py-16 md:py-24">
      <div className="mx-auto max-w-[1200px] px-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="text-xs font-medium text-[#E5ECE7] drop-shadow-sm">
            Zenon Features · Built for Sparx
          </p>
          <h1 className="mt-4 text-balance text-4xl font-bold tracking-tight text-[#FFFFFF] drop-shadow-sm sm:text-5xl">
            Straightforward, accurate, and supported.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#E9F0EA] drop-shadow-sm">
            No bloated setup or monthly subscriptions. Use Zenon for a whole day for free, see the
            results yourself, and pay £6 once if you want to keep it.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
          {FEATURES.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                delay: 0.06 * index,
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={{ y: -3 }}
              className="rounded-2xl border border-white/15 bg-[#0D130F]/72 p-7 backdrop-blur-md transition-colors hover:border-white/25"
            >
              <h2 className="text-xl font-semibold text-[#FFFFFF]">{feature.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#D1DBD3]">{feature.body}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 flex flex-wrap items-center gap-4"
        >
          <motion.a
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            href={DISCORD_INVITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-[#F2B432] px-5 py-3 text-sm font-semibold text-[#090A0D] hover:bg-[#F7C65E] transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <span>Start 1-Day Free Trial</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </motion.a>

          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => onNavigate('pricing')}
            className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-[#0D130F]/70 px-5 py-3 text-sm font-medium text-[#FFFFFF] backdrop-blur-md hover:border-white/40 hover:bg-[#0D130F]/85 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <span>View £6 Pricing</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
