import { ArrowUpRight, Building2, Compass, Layers, LayoutGrid, SunMedium } from 'lucide-react';
import { useRef, useState } from 'react';
import { SERVICES, ServiceItem } from '../data/business';

interface ServicesSectionProps {
  onSelectService: (projectType: string) => void;
}

function renderIcon(icon: ServiceItem['icon']) {
  const cls = 'w-5 h-5 text-[#C9A46C]';
  switch (icon) {
    case 'compass':
      return <Compass className={cls} strokeWidth={1.6} />;
    case 'layers':
      return <Layers className={cls} strokeWidth={1.6} />;
    case 'sun':
      return <SunMedium className={cls} strokeWidth={1.6} />;
    case 'building':
      return <Building2 className={cls} strokeWidth={1.6} />;
    case 'layout':
      return <LayoutGrid className={cls} strokeWidth={1.6} />;
  }
}

interface TiltCardProps {
  service: ServiceItem;
  onSelect: (projectType: string) => void;
}

function ServiceTiltCard({ service, onSelect }: TiltCardProps) {
  const cardRef = useRef<HTMLButtonElement | null>(null);
  const [transform, setTransform] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg)');
  const [glowPos, setGlowPos] = useState({ x: 50, y: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 9;
    const rotateX = (0.5 - py) * 9;
    setTransform(
      `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(6px)`,
    );
    setGlowPos({ x: px * 100, y: py * 100, active: true });
  };

  const handleMouseLeave = () => {
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)');
    setGlowPos((prev) => ({ ...prev, active: false }));
  };

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={() => onSelect(service.projectTypeValue)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform,
        transition: glowPos.active
          ? 'transform 80ms ease-out, border-color 180ms ease'
          : 'transform 360ms cubic-bezier(0.16, 1, 0.3, 1), border-color 200ms ease',
        willChange: 'transform',
      }}
      className={`${service.spanClass} group relative text-left flex flex-col justify-between p-7 sm:p-8 bg-[#131317] border border-[#F5F0E8]/10 hover:border-[#C9A46C]/45 rounded-xl overflow-hidden cursor-pointer focus-visible:outline-[#C9A46C]`}
    >
      {/* Subtle pointer-tracking brass sheen */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: glowPos.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${glowPos.x}% ${glowPos.y}%, rgba(201, 164, 108, 0.12), transparent 65%)`,
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full">
        <div className="flex items-start justify-between gap-4 mb-8">
          <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#1A1A20] border border-[#C9A46C]/20">
            {renderIcon(service.icon)}
          </div>
          <span className="font-mono text-xs text-[#9E968B] tabular-nums">{service.index}</span>
        </div>

        <h3 className="font-serif text-2xl sm:text-[1.75rem] leading-snug font-semibold text-[#F5F0E8] group-hover:text-[#E7DDD0] transition-colors">
          {service.index}. {service.title}
        </h3>

        <p className="mt-3 text-[15px] leading-relaxed text-[#B5ADA2] max-w-xl">
          {service.summary}
        </p>
      </div>

      <div className="relative z-10 mt-8 pt-5 border-t border-[#F5F0E8]/8 flex items-center justify-between gap-4 w-full">
        <span className="text-xs text-[#9E968B]">{service.details}</span>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#C9A46C] whitespace-nowrap shrink-0 group-hover:translate-x-0.5 transition-transform">
          Inquire <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </button>
  );
}

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  return (
    <section
      id="services"
      className="relative py-24 sm:py-32 bg-[#0B0B0D] border-t border-[#F5F0E8]/8"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#C9A46C] mb-3">
              Core Offerings · Interior & Architectural Practice
            </p>
            <h2 className="font-serif text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08] font-semibold text-[#F5F0E8] text-balance">
              Spaces shaped by proportion, light, and material honesty.
            </h2>
          </div>

          <p className="text-sm text-[#9E968B] max-w-xs leading-relaxed">
            Select any discipline below to pre-fill your project inquiry on WhatsApp.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SERVICES.map((service) => (
            <ServiceTiltCard
              key={service.id}
              service={service}
              onSelect={onSelectService}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
