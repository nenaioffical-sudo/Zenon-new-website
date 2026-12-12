import { ArrowUpRight, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { LogOut, ShieldCheck, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';

import { useAuth } from '../lib/auth';
import { AuthModal } from './AuthModal';

export const DISCORD_INVITE_URL = 'https://discord.gg/JKBpKrTXcM';

export type PageId = 'home' | 'features' | 'pricing' | 'support' | 'faq' | 'reviews' | 'admin';

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'features', label: 'Features' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'support', label: 'Support' },
  { id: 'faq', label: 'FAQ' },
  { id: 'reviews', label: 'Reviews' },
];

function AccountButtons({
  onOpenAuth,
  onNavigate,
}: {
  onOpenAuth: () => void;
  onNavigate: (page: PageId) => void;
}) {
  const { user, isAdmin, signOut } = useAuth();
  if (user) {
    return (
      <div className="flex items-center gap-2">
        {isAdmin && (
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="hidden items-center gap-1.5 rounded-lg border border-[#F2B432]/50 px-3 py-2 text-xs font-semibold text-[#F2B432] hover:bg-[#F2B432]/10 transition-colors sm:inline-flex whitespace-nowrap"
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Moderation</span>
          </button>
        )}
        <button
          type="button"
          onClick={signOut}
          aria-label={`Sign out of ${user.email ?? 'account'}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 text-[#F4F5F7] hover:bg-white/10 transition-colors"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={onOpenAuth}
      className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 px-3 py-2 text-xs font-medium text-[#FFFFFF] hover:bg-white/10 transition-colors whitespace-nowrap"
    >
      <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Sign in</span>
    </button>
  );
}

export function Navbar({ activePage, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const handleSelect = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/15 bg-[#0B100C]/68 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 sm:gap-8 sm:px-6">
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-[#FFFFFF] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2B432]"
        >
          <img
            src="/assets/aistudio/Untitled_design__1__951a8bf5.png"
            alt="Zenon logo"
            className="h-8 w-8 rounded-lg object-cover border border-white/20"
          />
          <span>Zenon</span>
        </button>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2B432] ${
                  isActive ? 'text-[#FFFFFF]' : 'text-[#C6D0C8] hover:text-[#FFFFFF]'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#F2B432]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <AccountButtons onOpenAuth={() => setAuthOpen(true)} onNavigate={onNavigate} />
          <motion.a
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            href={DISCORD_INVITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#F2B432] px-4 py-2 text-xs font-semibold text-[#090A0D] hover:bg-[#F7C65E] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2B432]"
          >
            <span>Join Discord</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </motion.a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/20 text-[#F4F5F7] hover:bg-white/10 md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Mobile navigation"
            className="overflow-hidden border-t border-white/12 bg-[#0B100C]/95 backdrop-blur-md md:hidden"
          >
            <div className="grid grid-cols-2 gap-2 px-5 py-4 text-sm font-medium">
              {NAV_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`min-h-[44px] rounded-xl px-4 py-2.5 text-left transition-colors ${
                      isActive
                        ? 'bg-white/12 text-[#F2B432] font-semibold'
                        : 'bg-white/4 text-[#D6DFD8] hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
      <AnimatePresence initial={false}>
        {authOpen && (
          <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
        )}
      </AnimatePresence>
    </header>
  );
}
