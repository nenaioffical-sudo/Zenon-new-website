import { DISCORD_INVITE_URL, PageId } from './Navbar';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-white/12 bg-[#0B100C]/72 py-6 backdrop-blur-md sm:py-7">
      <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-4 sm:px-6 md:flex-row md:items-center">
        <div className="flex items-center gap-3">
          <img
            src="/assets/aistudio/Untitled_design__1__951a8bf5.png"
            alt="Zenon logo"
            className="h-8 w-8 rounded-lg object-cover border border-white/15 sm:h-9 sm:w-9"
          />
          <div>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-display text-base font-bold tracking-tight text-[#FFFFFF] sm:text-lg"
            >
              Zenon
            </button>
            <p className="mt-0.5 text-xs text-[#CBD4CD]">
              Sparx Homework Autocompleter · 1-Day Free Trial · £6 One-Time
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#CBD4CD]">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="hover:text-[#FFFFFF] transition-colors"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => onNavigate('features')}
            className="hover:text-[#FFFFFF] transition-colors"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => onNavigate('pricing')}
            className="hover:text-[#FFFFFF] transition-colors"
          >
            Pricing
          </button>
          <button
            type="button"
            onClick={() => onNavigate('support')}
            className="hover:text-[#FFFFFF] transition-colors"
          >
            Support
          </button>
          <button
            type="button"
            onClick={() => onNavigate('faq')}
            className="hover:text-[#FFFFFF] transition-colors"
          >
            FAQ
          </button>
          <a
            href={DISCORD_INVITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#F2B432] hover:underline underline-offset-4"
          >
            Discord
          </a>
          <span className="text-[#8E9B92]">© 2026 Zenon</span>
        </div>
      </div>
    </footer>
  );
}
