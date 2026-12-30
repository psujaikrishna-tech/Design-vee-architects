import { Menu, Star, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BUSINESS } from '../data/business';

interface HeaderProps {
  onBookClick: () => void;
}

const NAV_LINKS = [
  { label: 'Services', href: '#services' },
  { label: 'Client Works', href: '#works' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Contact', href: '#contact' },
];

export function Header({ onBookClick }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = () => setMenuOpen(false);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-200 ${
        scrolled || menuOpen
          ? 'bg-[#0B0B0D]/95 border-b border-[#F5F0E8]/12'
          : 'bg-[#0B0B0D]/72 border-b border-[#F5F0E8]/8'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#top"
          className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#F5F0E8] whitespace-nowrap shrink-0 hover:text-[#E0BE86] transition-colors"
        >
          {BUSINESS.name}
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-[13px] font-medium text-[#C8C0B4]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 hover:text-[#F5F0E8] transition-colors relative after:absolute after:bottom-0 after:left-0 after:w-0 after:h-px after:bg-[#C9A46C] hover:after:w-full after:transition-all after:duration-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Verified Google rating + primary action */}
        <div className="hidden md:flex items-center gap-5 shrink-0">
          <a
            href="#reviews"
            className="flex items-center gap-1.5 text-xs text-[#D8D0C4] hover:text-[#F5F0E8] transition-colors whitespace-nowrap shrink-0"
            aria-label={`Rated ${BUSINESS.rating} stars from ${BUSINESS.reviewCount} Google reviews`}
          >
            <Star className="w-3.5 h-3.5 fill-[#E8B84B] text-[#E8B84B] shrink-0" />
            <span className="font-semibold text-[#F5F0E8] tabular-nums">{BUSINESS.rating}</span>
            <span className="text-[#9E968B]" aria-hidden="true">
              ·
            </span>
            <span className="text-[#B5ADA2] tabular-nums">
              {BUSINESS.reviewCount} Google reviews
            </span>
          </a>

          <button
            type="button"
            onClick={onBookClick}
            className="cta-glow px-4 py-2 text-xs font-semibold tracking-wide text-[#0B0B0D] bg-[#C9A46C] hover:bg-[#E0BE86] rounded-md transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book Free Consultation
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="md:hidden w-11 h-11 flex items-center justify-center text-[#F5F0E8] hover:text-[#C9A46C] transition-colors shrink-0 cursor-pointer"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-[#F5F0E8]/10 bg-[#0B0B0D] px-5 py-5 space-y-4">
          <div className="flex items-center gap-2 text-xs text-[#C8C0B4] pb-3 border-b border-[#F5F0E8]/8">
            <Star className="w-3.5 h-3.5 fill-[#E8B84B] text-[#E8B84B] shrink-0" />
            <span className="font-semibold text-[#F5F0E8] tabular-nums">{BUSINESS.rating}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{BUSINESS.reviewCount} Google reviews</span>
          </div>
          <nav className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleNavClick}
                className="py-3 text-sm font-medium text-[#D8D0C4] hover:text-[#F5F0E8] border-b border-[#F5F0E8]/6 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onBookClick();
            }}
            className="w-full py-3.5 text-sm font-semibold text-[#0B0B0D] bg-[#C9A46C] hover:bg-[#E0BE86] rounded-md transition-colors cursor-pointer"
          >
            Book Free Consultation
          </button>
        </div>
      )}
    </header>
  );
}
