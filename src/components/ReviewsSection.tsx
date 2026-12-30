import { ExternalLink, MapPin, Star, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BUSINESS, REVIEW_SCREENSHOTS, ReviewScreenshotItem } from '../data/business';

export function ReviewsSection() {
  const [activeShot, setActiveShot] = useState<ReviewScreenshotItem | null>(null);

  useEffect(() => {
    if (!activeShot) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveShot(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeShot]);

  const [primaryReview, ...secondaryReviews] = REVIEW_SCREENSHOTS;

  return (
    <section
      id="reviews"
      className="relative py-24 sm:py-32 bg-[#0B0B0D] border-t border-[#F5F0E8]/8"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b border-[#F5F0E8]/10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#C9A46C] mb-3">
              Google Business Profile · Client Reviews
            </p>
            <h2 className="font-serif text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08] font-semibold text-[#F5F0E8] text-balance">
              Rated {BUSINESS.rating} across {BUSINESS.reviewCount} Google reviews.
            </h2>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-[#E8B84B] text-[#E8B84B]" />
              ))}
              <span className="ml-2 font-mono text-xl font-medium text-[#F5F0E8] tabular-nums">
                {BUSINESS.rating}
              </span>
              <span className="mx-1.5 text-[#9E968B]/60" aria-hidden="true">
                ·
              </span>
              <span className="text-sm text-[#B5ADA2] tabular-nums">
                {BUSINESS.reviewCount} Google reviews
              </span>
            </div>

            <p className="mt-5 flex items-start gap-2.5 text-sm text-[#B5ADA2]">
              <MapPin className="w-4 h-4 text-[#C9A46C] mt-0.5 shrink-0" />
              <span>
                {BUSINESS.name} — {BUSINESS.address}
              </span>
            </p>
          </div>

          <a
            href={BUSINESS.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#F5F0E8] bg-[#16161B] hover:bg-[#1E1E24] border border-[#F5F0E8]/14 hover:border-[#C9A46C]/45 rounded-md transition-colors duration-200 whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            View Google Business Profile
            <ExternalLink className="w-4 h-4 text-[#C9A46C]" />
          </a>
        </div>

        {/* Locked balanced layout showcasing all 3 real Google review screenshots */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {primaryReview && (
            <figure className="lg:col-span-6 overflow-hidden rounded-xl border border-[#F5F0E8]/12 bg-[#1A1A1E] hover:border-[#C9A46C]/40 transition-colors p-4 flex flex-col justify-between">
              <button
                type="button"
                onClick={() => setActiveShot(primaryReview)}
                className="block w-full h-full flex items-center cursor-zoom-in focus-visible:outline-[#C9A46C]"
                aria-label={`View full review screenshot from ${primaryReview.reviewer}`}
              >
                <img
                  src={primaryReview.src}
                  alt={primaryReview.alt}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  loading="lazy"
                  className="w-full h-auto rounded-lg object-contain select-none"
                />
              </button>
            </figure>
          )}

          <div className="lg:col-span-6 flex flex-col justify-between gap-5">
            {secondaryReviews.map((shot) => (
              <figure
                key={shot.id}
                className="flex-1 overflow-hidden rounded-xl border border-[#F5F0E8]/12 bg-[#1A1A1E] hover:border-[#C9A46C]/40 transition-colors p-4 flex items-center"
              >
                <button
                  type="button"
                  onClick={() => setActiveShot(shot)}
                  className="block w-full cursor-zoom-in focus-visible:outline-[#C9A46C]"
                  aria-label={`View full review screenshot from ${shot.reviewer}`}
                >
                  <img
                    src={shot.src}
                    alt={shot.alt}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    loading="lazy"
                    className="w-full h-auto rounded-lg object-contain select-none"
                  />
                </button>
              </figure>
            ))}
          </div>
        </div>
      </div>

      {/* Read-only zoom lightbox for review screenshots */}
      {activeShot && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Review by ${activeShot.reviewer}`}
          onClick={() => setActiveShot(null)}
          className="fixed inset-0 z-50 bg-[#070709]/92 flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl flex flex-col"
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-[#F5F0E8]">
                Google Review · {activeShot.reviewer}
              </p>
              <button
                type="button"
                onClick={() => setActiveShot(null)}
                aria-label="Close review view"
                className="w-10 h-10 flex items-center justify-center rounded-md border border-[#F5F0E8]/18 bg-[#141419] text-[#F5F0E8] hover:border-[#C9A46C]/60 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="rounded-xl border border-[#F5F0E8]/12 bg-[#1A1A1E] p-4 overflow-hidden">
              <img
                src={activeShot.src}
                alt={activeShot.alt}
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-full h-auto max-h-[75vh] object-contain rounded-lg select-none"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
