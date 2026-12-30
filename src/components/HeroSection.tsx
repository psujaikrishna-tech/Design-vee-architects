import {
  ArrowDownRight,
  ChevronDown,
  ChevronUp,
  Layers,
  Move3d,
  Phone,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { BUSINESS } from '../data/business';
import { CameraPreset } from '../scene/architecturalScene';
import { HeroCanvas3D } from './HeroCanvas3D';

interface HeroSectionProps {
  onBookClick: () => void;
}

const PRESET_OPTIONS: { id: CameraPreset; label: string }[] = [
  { id: 'perspective', label: 'Perspective' },
  { id: 'elevation', label: 'Elevation' },
  { id: 'plan', label: 'Plan View' },
];

export function HeroSection({ onBookClick }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const [preset, setPreset] = useState<CameraPreset>('perspective');
  const [exploded, setExploded] = useState(false);
  const [orbitMode, setOrbitMode] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [controlsOpen, setControlsOpen] = useState(true);

  const handleToggleOrbit = () => {
    setOrbitMode((prev) => {
      const next = !prev;
      if (next) {
        setAutoRotate(false);
      }
      return next;
    });
  };

  const handleReset = () => {
    setPreset('perspective');
    setExploded(false);
    setResetSignal((n) => n + 1);
  };

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative min-h-[100svh] w-full flex flex-col justify-between overflow-hidden bg-[#0B0B0D] pt-16"
    >
      {/* Full-bleed interactive 3D architectural canvas */}
      <HeroCanvas3D
        preset={preset}
        exploded={exploded}
        orbitMode={orbitMode}
        autoRotate={autoRotate}
        resetSignal={resetSignal}
        heroRef={heroRef}
      />

      {/* Measured contrast scrim so left editorial typography remains crisp */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
          orbitMode
            ? 'opacity-20 bg-gradient-to-r from-[#0B0B0D]/80 via-transparent to-transparent'
            : 'opacity-100 bg-gradient-to-r from-[#0B0B0D]/90 via-[#0B0B0D]/52 to-transparent'
        }`}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0B0B0D] via-[#0B0B0D]/55 to-transparent"
        aria-hidden="true"
      />

      {/* Primary Hero Content — fades back subtly when inspecting 360° Orbit mode */}
      <div
        className={`pointer-events-none relative z-10 flex-1 flex items-center max-w-7xl w-full mx-auto px-5 sm:px-8 py-16 md:py-20 transition-opacity duration-300 ${
          orbitMode ? 'opacity-0 lg:opacity-0' : 'opacity-100'
        }`}
      >
        <div className="max-w-xl">
          <p className="text-[13px] font-medium tracking-wide text-[#C9A46C] mb-5">
            {BUSINESS.category}
            <span className="mx-2 text-[#C9A46C]/45" aria-hidden="true">
              ·
            </span>
            {BUSINESS.shortLocation}
          </p>

          <h1 className="font-serif text-[clamp(2.65rem,5.2vw,4.5rem)] leading-[1.03] font-semibold tracking-tight text-[#F5F0E8] text-balance">
            Architectural Precision. Timeless Interiors.
          </h1>

          <p className="mt-6 text-[15px] sm:text-base leading-relaxed text-[#C9C1B5] max-w-md">
            Thoughtfully composed interior and architectural spaces from PA medu,
            Bharathi Nagar, Lakshmipuram — rated{' '}
            <span className="text-[#F5F0E8] font-medium tabular-nums">{BUSINESS.rating}</span>{' '}
            across{' '}
            <span className="text-[#F5F0E8] font-medium tabular-nums">
              {BUSINESS.reviewCount} Google reviews
            </span>
            .
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onBookClick}
              className="pointer-events-auto cta-glow inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0B0B0D] bg-[#C9A46C] hover:bg-[#E0BE86] rounded-md transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book Free Consultation
              <ArrowDownRight className="w-4 h-4" />
            </button>

            <a
              href={`tel:${BUSINESS.phoneTel}`}
              className="pointer-events-auto inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-[#F5F0E8] border border-[#F5F0E8]/20 hover:border-[#C9A46C]/60 bg-[#0B0B0D]/60 rounded-md transition-colors duration-200 whitespace-nowrap shrink-0 tabular-nums"
            >
              <Phone className="w-4 h-4 text-[#C9A46C]" />
              Call {BUSINESS.phoneDisplay}
            </a>
          </div>
        </div>
      </div>

      {/* Bottom collapsible 3D architectural inspection dock */}
      <div className="pointer-events-none relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 pb-6 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
        <p className="text-xs text-[#9E968B] tabular-nums">
          {orbitMode ? (
            <span className="text-[#E0BE86]">
              360° Orbit active · Drag to rotate around the model · Scroll to zoom
            </span>
          ) : (
            <>
              {BUSINESS.hoursStatus}
              <span className="mx-2 text-[#9E968B]/45" aria-hidden="true">
                ·
              </span>
              {BUSINESS.hoursDetail}
              <span className="mx-2 text-[#9E968B]/45" aria-hidden="true">
                ·
              </span>
              Click Rotate 360° to orbit freely
            </>
          )}
        </p>

        <div className="pointer-events-auto flex flex-col items-end">
          <button
            type="button"
            onClick={() => setControlsOpen((prev) => !prev)}
            className="mb-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#9E968B] hover:text-[#F5F0E8] transition-colors cursor-pointer"
            aria-expanded={controlsOpen}
          >
            {controlsOpen ? (
              <>
                Hide Controls <ChevronDown className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                Show 3D Controls <ChevronUp className="w-3.5 h-3.5" />
              </>
            )}
          </button>

          {controlsOpen && (
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#121216]/92 border border-[#F5F0E8]/14 rounded-lg">
              {PRESET_OPTIONS.map((opt) => {
                const active = preset === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPreset(opt.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#C9A46C] text-[#0B0B0D]'
                        : 'text-[#C8C0B4] hover:text-[#F5F0E8]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}

              <span className="w-px h-4 bg-[#F5F0E8]/14 mx-1" aria-hidden="true" />

              <button
                type="button"
                onClick={handleToggleOrbit}
                aria-pressed={orbitMode}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  orbitMode
                    ? 'bg-[#F5F0E8] text-[#0B0B0D]'
                    : 'text-[#C8C0B4] hover:text-[#F5F0E8]'
                }`}
              >
                <Move3d className="w-3.5 h-3.5" />
                {orbitMode ? 'Exit 360°' : 'Rotate 360°'}
              </button>

              <button
                type="button"
                onClick={() => setAutoRotate((prev) => !prev)}
                aria-pressed={autoRotate}
                title="Toggle smooth turntable rotation"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  autoRotate
                    ? 'bg-[#C9A46C]/25 text-[#E0BE86] border border-[#C9A46C]/45'
                    : 'text-[#C8C0B4] hover:text-[#F5F0E8] border border-transparent'
                }`}
              >
                <RotateCw className="w-3.5 h-3.5" />
                Spin
              </button>

              <button
                type="button"
                onClick={() => setExploded((prev) => !prev)}
                aria-pressed={exploded}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  exploded
                    ? 'bg-[#F5F0E8] text-[#0B0B0D]'
                    : 'text-[#C8C0B4] hover:text-[#F5F0E8]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                {exploded ? 'Assemble' : 'Explode'}
              </button>

              {orbitMode && (
                <button
                  type="button"
                  onClick={handleReset}
                  title="Reset camera angle"
                  aria-label="Reset camera angle"
                  className="inline-flex items-center justify-center w-8 h-7 text-[#C8C0B4] hover:text-[#F5F0E8] rounded-md transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
