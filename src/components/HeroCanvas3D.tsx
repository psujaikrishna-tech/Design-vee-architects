import { useEffect, useRef, useState } from 'react';
import {
  CameraPreset,
  hasWebGLSupport,
  mountArchitecturalScene,
  SceneController,
} from '../scene/architecturalScene';

interface HeroCanvas3DProps {
  preset: CameraPreset;
  exploded: boolean;
  orbitMode: boolean;
  autoRotate: boolean;
  resetSignal: number;
  heroRef: React.RefObject<HTMLElement | null>;
}

export function HeroCanvas3D({
  preset,
  exploded,
  orbitMode,
  autoRotate,
  resetSignal,
  heroRef,
}: HeroCanvas3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<SceneController | null>(null);
  const [fallbackActive, setFallbackActive] = useState<boolean>(() => !hasWebGLSupport());

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !hasWebGLSupport()) {
      setFallbackActive(true);
      return;
    }

    let controller: SceneController | null = null;
    try {
      controller = mountArchitecturalScene(
        container,
        () => setFallbackActive(true),
        () => setFallbackActive(false),
      );
      controllerRef.current = controller;
    } catch {
      setFallbackActive(true);
      return;
    }

    const observeTarget = heroRef.current ?? container;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        controller?.setInView(entry ? entry.isIntersecting : true);
      },
      { threshold: 0.05 },
    );
    io.observe(observeTarget);

    const handleScroll = () => {
      const el = heroRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const progress = Math.min(Math.max(-rect.top / Math.max(rect.height, 1), 0), 1);
      controller?.setScrollProgress(progress);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      io.disconnect();
      controller?.dispose();
      controllerRef.current = null;
    };
  }, [heroRef]);

  useEffect(() => {
    controllerRef.current?.setPreset(preset);
  }, [preset]);

  useEffect(() => {
    controllerRef.current?.setExploded(exploded);
  }, [exploded]);

  useEffect(() => {
    controllerRef.current?.setOrbitMode(orbitMode);
  }, [orbitMode]);

  useEffect(() => {
    controllerRef.current?.setAutoRotate(autoRotate);
  }, [autoRotate]);

  useEffect(() => {
    if (resetSignal > 0) {
      controllerRef.current?.resetView();
    }
  }, [resetSignal]);

  if (fallbackActive) {
    return (
      <div
        className="absolute inset-0 arch-grid-bg overflow-hidden bg-[#0B0B0D]"
        aria-hidden="true"
      >
        <div className="absolute right-[8%] top-1/2 -translate-y-1/2 w-[520px] h-[340px] max-w-[85vw]">
          <div className="absolute inset-0 border border-[#C9A46C]/25 bg-[#16161A]/60" />
          <div className="absolute -top-8 left-12 right-8 h-36 border border-[#E7DDD0]/25 bg-[#241E18]/50" />
          <div className="absolute bottom-8 left-8 w-44 h-28 border border-[#C9A46C]/35" />
          <div className="absolute inset-x-0 top-1/2 h-px bg-[#C9A46C]/20" />
          <div className="absolute inset-y-0 left-1/3 w-px bg-[#C9A46C]/20" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className={`absolute inset-0 w-full h-full overflow-hidden bg-[#0B0B0D] ${
        orbitMode ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
      }`}
      aria-label="Interactive 3D architectural model"
    />
  );
}
