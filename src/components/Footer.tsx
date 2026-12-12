import { DISCORD_INVITE_URL, PageId } from './Navbar';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-white/12 bg-[#0B100C]/75 py-7 backdrop-blur-md sm:py-8">
      <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-5 px-5 sm:px-6 md:flex-row md:items-center">
        <div className="flex items-center gap-3">
          <img
            src="/assets/aistudio/Untitled_design__1__951a8bf5.png"
            alt="Zenon logo"
            className="h-9 w-9 rounded-lg object-cover border border-white/15"
          />
          <div>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-display text-lg font-bold tracking-tight text-[#FFFFFF]"
            >
              Zenon
            </button>
            <p className="mt-0.5 text-xs text-[#CBD4CD]">
              Sparx Homework Autocompleter · 1-Day Free Trial · £6 One-Time
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-[#CBD4CD]">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="py-1 hover:text-[#FFFFFF] transition-colors"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => onNavigate('features')}
            className="py-1 hover:text-[#FFFFFF] transition-colors"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => onNavigate('pricing')}
            className="py-1 hover:text-[#FFFFFF] transition-colors"
          >
            Pricing
          </button>
          <button
            type="button"
            onClick={() => onNavigate('support')}
            className="py-1 hover:text-[#FFFFFF] transition-colors"
          >
            Support
          </button>
          <button
            type="button"
            onClick={() => onNavigate('faq')}
            className="py-1 hover:text-[#FFFFFF] transition-colors"
          >
            FAQ
          </button>
          <button
            type="button"
            onClick={() => onNavigate('reviews')}
            className="py-1 hover:text-[#FFFFFF] transition-colors"
          >
            Reviews
          </button>
          <a
            href={DISCORD_INVITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="py-1 text-[#F2B432] hover:underline underline-offset-4"
          >
            Discord
          </a>
          <span className="py-1 text-[#8E9B92]">© 2026 Zenon</span>
        </div>
      </div>
    </footer>
  );
}
