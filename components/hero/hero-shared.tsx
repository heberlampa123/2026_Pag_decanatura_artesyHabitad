'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ChevronRight,
  GraduationCap,
  Building,
  Layers,
  Compass,
} from 'lucide-react';
import { HeroCaption } from './types';

interface HeroLogoProps {
  logoUrl: string | null;
  initials?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallbackStyle?: React.CSSProperties;
}

/**
 * Renderiza el logo institucional con fallback tipográfico seguro si falta o falla la carga.
 */
export function HeroLogo({
  logoUrl,
  initials = 'ARQ',
  alt,
  className = 'w-14 h-14',
  imgClassName = 'w-full h-full object-contain',
  fallbackStyle,
}: HeroLogoProps) {
  const [imgError, setImgError] = useState(false);

  if (!logoUrl || imgError) {
    return (
      <div
        className={`${className} flex items-center justify-center font-extrabold tracking-wider select-none`}
        style={fallbackStyle || { color: 'var(--brand-ink)' }}
      >
        {initials}
      </div>
    );
  }

  return (
    <div className={`${className} flex items-center justify-center overflow-hidden`}>
      <img
        src={logoUrl}
        alt={alt}
        className={imgClassName}
        onError={() => setImgError(true)}
      />
    </div>
  );
}

interface HeroActionButtonsProps {
  centered?: boolean;
  compact?: boolean;
  pill?: boolean;
}

/**
 * Fila unificada de botones de acción del Hero con protagonismo real de --brand-primary y --brand-secondary
 * y contraste automático WCAG (--brand-on-primary / --brand-on-secondary).
 */
export function HeroActionButtons({
  centered = false,
  compact = false,
  pill = false,
}: HeroActionButtonsProps) {
  const padPrimary = compact ? 'px-5 py-2.5 text-xs sm:text-sm' : 'px-6 py-3.5 text-sm';
  const padSecondary = compact ? 'px-4 py-2.5 text-xs sm:text-sm' : 'px-5 py-3.5 text-sm';
  const radiusClass = pill ? 'rounded-full' : 'rounded-lg';

  return (
    <div
      className={`flex flex-wrap items-center gap-3 sm:gap-4 ${
        centered ? 'justify-center' : 'justify-start'
      }`}
    >
      {/* Botón Principal: degradado --brand-primary con sombra luminosa */}
      <Link
        href="/convocatorias"
        className={`inline-flex items-center gap-2 ${padPrimary} ${radiusClass} font-semibold transition-all duration-200 active:scale-[0.97] hover:brightness-110 hover:-translate-y-0.5`}
        style={{
          background:
            'linear-gradient(135deg, var(--brand-primary), color-mix(in srgb, var(--brand-primary) 78%, var(--brand-secondary)))',
          color: 'var(--brand-on-primary)',
          boxShadow: '0 10px 28px -6px var(--brand-primary-glow)',
        }}
      >
        <span>Convocatorias Vigentes</span>
        <ArrowRight className="w-4 h-4 stroke-[2.25]" />
      </Link>

      {/* Botón Secundario: borde definido en --brand-secondary + hover sólido */}
      <Link
        href="/nosotros"
        className={`group inline-flex items-center gap-2 ${padSecondary} ${radiusClass} font-semibold border-2 backdrop-blur-md transition-all duration-200 active:scale-[0.97] bg-[var(--brand-secondary-soft)] border-[var(--brand-secondary)] text-[var(--brand-secondary-light)] hover:bg-[var(--brand-secondary)] hover:text-[var(--brand-on-secondary)]`}
        style={{
          boxShadow: '0 6px 20px -6px var(--brand-secondary-glow)',
        }}
      >
        <span>Conoce el Área</span>
      </Link>

      {/* Enlace Terciario: subrayado y flecha en --brand-primary / --brand-secondary */}
      <Link
        href="/carreras"
        className={`group inline-flex items-center gap-1.5 ${
          compact ? 'px-3 py-2 text-xs sm:text-sm' : 'px-4 py-3 text-sm'
        } ${radiusClass} font-semibold transition-colors duration-200 underline decoration-2 underline-offset-4 decoration-[var(--brand-secondary)] hover:bg-[var(--brand-primary-soft)]`}
        style={{ color: 'var(--brand-primary-light)' }}
      >
        <span>Carreras del Área</span>
        <ChevronRight
          className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
          style={{ color: 'var(--brand-secondary)' }}
        />
      </Link>
    </div>
  );
}

interface HeroCaptionBadgeProps {
  caption: HeroCaption | null;
  className?: string;
  surface?: 'adaptive' | 'on-dark';
}

/**
 * Pie de foto discreto y elegante para la portada activa con punto en --brand-secondary.
 */
export function HeroCaptionBadge({
  caption,
  className = '',
  surface = 'on-dark',
}: HeroCaptionBadgeProps) {
  if (!caption) return null;

  return (
    <div
      className={`inline-flex items-center gap-2.5 px-3 py-1.5 rounded-md border backdrop-blur-md transition-colors duration-300 ${
        surface === 'on-dark'
          ? 'bg-stone-950/75 border-white/20 text-stone-100'
          : 'bg-[var(--brand-surface-card)]/90 border-[var(--brand-border)] text-[var(--brand-ink)]'
      } ${className}`}
    >
      <span
        className="w-2 h-2 rounded-full shrink-0"
        style={{ backgroundColor: 'var(--brand-secondary)' }}
      />
      <p className="text-[11px] sm:text-xs truncate max-w-[260px] sm:max-w-md">
        <strong className="font-semibold">{caption.title}</strong>
        {caption.subtitle && (
          <span className="opacity-80 ml-1.5">· {caption.subtitle}</span>
        )}
      </p>
    </div>
  );
}

interface HeroAcademicSpecsBarProps {
  showProgress?: boolean;
  isPaused?: boolean;
  portadasCount: number;
  progressKey: number;
  slideDuration: number;
}

/**
 * Barra inferior compartida de especificaciones académicas con presencia cromática real en Modo Claro y Oscuro.
 */
export function HeroAcademicSpecsBar({
  showProgress = true,
  isPaused = false,
  portadasCount,
  progressKey,
  slideDuration,
}: HeroAcademicSpecsBarProps) {
  const specs = [
    { icon: GraduationCap, label: 'Carreras Asociadas', value: 'Arquitectura y Artes Plásticas', accent: 'primary' as const },
    { icon: Building, label: 'Gestión Institucional', value: 'Área Académica 6 · UPEA', accent: 'secondary' as const },
    { icon: Layers, label: 'Atención y Canales', value: 'Decanatura de Área', accent: 'primary' as const },
    { icon: Compass, label: 'Sede Central', value: 'Villa Esperanza · El Alto', accent: 'secondary' as const },
  ];

  return (
    <div
      className="relative z-30 w-full border-t backdrop-blur-md transition-colors duration-300"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--brand-primary) 8%, var(--brand-surface))',
        borderColor: 'color-mix(in srgb, var(--brand-primary) 30%, var(--brand-border))',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 divide-y sm:divide-y-0 sm:divide-x"
          style={{ borderColor: 'var(--brand-border)' }}
        >
          {specs.map((spec, idx) => {
            const Icon = spec.icon;
            const isPrimary = spec.accent === 'primary';
            return (
              <div
                key={spec.label}
                className={`flex items-center gap-3 ${idx > 0 ? 'sm:pl-4' : ''} ${
                  idx >= 2 ? 'pt-2 sm:pt-0' : ''
                }`}
                style={{ borderColor: 'var(--brand-border)' }}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border transition-colors duration-300"
                  style={{
                    backgroundColor: isPrimary
                      ? 'var(--brand-primary-soft)'
                      : 'var(--brand-secondary-soft)',
                    borderColor: isPrimary
                      ? 'color-mix(in srgb, var(--brand-primary) 35%, transparent)'
                      : 'color-mix(in srgb, var(--brand-secondary) 35%, transparent)',
                    color: isPrimary ? 'var(--brand-primary-light)' : 'var(--brand-secondary-light)',
                  }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p
                    className="text-[10px] uppercase tracking-wider font-semibold"
                    style={{
                      color: isPrimary ? 'var(--brand-primary-light)' : 'var(--brand-secondary-light)',
                    }}
                  >
                    {spec.label}
                  </p>
                  <p
                    className="text-xs font-semibold"
                    style={{ color: 'var(--brand-ink)' }}
                  >
                    {spec.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showProgress && portadasCount > 1 && !isPaused && (
        <div
          className="w-full h-[3px] overflow-hidden"
          style={{ backgroundColor: 'var(--brand-border)' }}
        >
          <div
            key={progressKey}
            className="h-full origin-left hero-progress-bar"
            style={{
              background: 'linear-gradient(90deg, var(--brand-primary), var(--brand-secondary))',
              animationDuration: `${slideDuration}ms`,
            }}
          />
        </div>
      )}
    </div>
  );
}
