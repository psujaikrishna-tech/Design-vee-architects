import { BUSINESS } from '../data/business';

export function Footer() {
  return (
    <footer className="bg-[#08080A] border-t border-[#F5F0E8]/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div>
          <p className="font-serif text-xl font-semibold text-[#F5F0E8]">{BUSINESS.name}</p>
          <p className="mt-1.5 text-xs text-[#8D857B] max-w-md leading-relaxed">
            {BUSINESS.address}
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6 text-xs text-[#A8A095]"
        >
          <a href="#services" className="hover:text-[#F5F0E8] transition-colors">
            Services
          </a>
          <a href="#works" className="hover:text-[#F5F0E8] transition-colors">
            Client Works
          </a>
          <a href="#reviews" className="hover:text-[#F5F0E8] transition-colors">
            Reviews
          </a>
          <a href="#contact" className="hover:text-[#F5F0E8] transition-colors">
            Contact
          </a>
          <a
            href={`tel:${BUSINESS.phoneTel}`}
            className="text-[#C9A46C] hover:text-[#E0BE86] transition-colors tabular-nums"
          >
            {BUSINESS.phoneDisplay}
          </a>
        </nav>
      </div>

      <div className="border-t border-[#F5F0E8]/6">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#787168]">
          <span>© 2026 {BUSINESS.name}. All rights reserved.</span>
          <span className="tabular-nums">
            Rated {BUSINESS.rating} · {BUSINESS.reviewCount} Google reviews
          </span>
        </div>
      </div>
    </footer>
  );
}
