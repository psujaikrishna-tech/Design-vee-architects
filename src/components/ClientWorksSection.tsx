import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BUSINESS, PROJECT_GALLERY, WorkCategory } from '../data/business';

type FilterOption = 'All' | WorkCategory;
const FILTERS: FilterOption[] = ['All', 'Interior', 'Architecture', 'Elevation'];

export function ClientWorksSection() {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visibleItems =
    activeFilter === 'All'
      ? PROJECT_GALLERY
      : PROJECT_GALLERY.filter((item) => item.category === activeFilter);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((idx) => (idx === null ? null : (idx + 1) % visibleItems.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((idx) =>
          idx === null ? null : (idx - 1 + visibleItems.length) % visibleItems.length,
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, visibleItems.length]);

  const activePhoto = lightboxIndex !== null ? visibleItems[lightboxIndex] : null;

  return (
    <section
      id="works"
      className="relative py-24 sm:py-32 bg-[#0F0F12] border-t border-[#F5F0E8]/8"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#C9A46C] mb-3">
              Client Works · {BUSINESS.shortLocation}
            </p>
            <h2 className="font-serif text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08] font-semibold text-[#F5F0E8] text-balance">
              Selected interior, architectural, and facade work.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter client works by category"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#16161B] border border-[#F5F0E8]/10 rounded-lg self-start lg:self-auto"
          >
            {FILTERS.map((filter) => {
              const active = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveFilter(filter);
                    setLightboxIndex(null);
                  }}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#C9A46C] text-[#0B0B0D]'
                      : 'text-[#B5ADA2] hover:text-[#F5F0E8]'
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        {/* Locked, read-only gallery of all 6 real project photos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleItems.map((item, idx) => (
            <figure
              key={item.id}
              className="group overflow-hidden rounded-xl border border-[#F5F0E8]/10 bg-[#141419] hover:border-[#C9A46C]/45 transition-colors duration-200"
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="relative block w-full aspect-[4/3] overflow-hidden bg-[#0B0B0D] cursor-zoom-in focus-visible:outline-[#C9A46C]"
                aria-label={`View full image: ${item.title}`}
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  loading="lazy"
                  className="w-full h-full object-cover select-none transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </button>

              <figcaption className="p-5 flex items-center justify-between gap-4 border-t border-[#F5F0E8]/8">
                <span className="text-sm font-medium text-[#F5F0E8] truncate">{item.title}</span>
                <span className="text-xs text-[#9E968B] whitespace-nowrap shrink-0">
                  {item.category}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* Read-only full-screen lightbox */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 bg-[#070709]/92 flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl flex flex-col items-center"
          >
            <div className="w-full flex items-center justify-between mb-4 gap-4">
              <div>
                <p className="font-serif text-xl sm:text-2xl font-semibold text-[#F5F0E8]">
                  {activePhoto.title}
                </p>
                <p className="text-xs text-[#9E968B] tabular-nums">
                  {activePhoto.category}
                  <span className="mx-2" aria-hidden="true">
                    ·
                  </span>
                  {lightboxIndex + 1} / {visibleItems.length}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close full image view"
                className="w-10 h-10 flex items-center justify-center rounded-md border border-[#F5F0E8]/18 bg-[#141419] text-[#F5F0E8] hover:border-[#C9A46C]/60 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative w-full flex items-center justify-center rounded-xl border border-[#F5F0E8]/12 bg-[#0B0B0D] overflow-hidden max-h-[76vh]">
              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-full max-h-[76vh] object-contain select-none"
              />

              {visibleItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + visibleItems.length) % visibleItems.length,
                      )
                    }
                    aria-label="Previous project photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-md bg-[#0B0B0D]/80 border border-[#F5F0E8]/18 text-[#F5F0E8] hover:border-[#C9A46C] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex((lightboxIndex + 1) % visibleItems.length)}
                    aria-label="Next project photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-md bg-[#0B0B0D]/80 border border-[#F5F0E8]/18 text-[#F5F0E8] hover:border-[#C9A46C] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
