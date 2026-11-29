import type React from 'react';
import { Portada, DescripcionInstitucion } from '@/lib/api';

export type HeroVariantId = 1 | 2 | 3;

export interface HeroCaption {
  title: string;
  subtitle?: string;
}

export interface HeroSharedProps {
  institucion: DescripcionInstitucion | null;
  portadas: Portada[];
  currentSlide: number;
  loading: boolean;
  isPaused: boolean;
  progressKey: number;
  slideDuration: number;
  mousePos: { x: number; y: number };
  logoUrl: string | null;
  title: string;
  description: string;
  caption: HeroCaption | null;
  getPortadaUrl: (portada?: Portada) => string;
  nextSlide: () => void;
  prevSlide: () => void;
  goToSlide: (idx: number) => void;
  setIsPaused: (paused: boolean) => void;
  onMouseMove: (e: React.MouseEvent<HTMLElement>) => void;
  onMouseLeave: () => void;
  heroRef: React.RefObject<HTMLElement | null>;
}

