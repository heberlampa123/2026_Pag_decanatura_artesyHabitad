'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HeroSharedProps } from './types';
import {
  HeroLogo,
  HeroActionButtons,
  HeroCaptionBadge,
  HeroAcademicSpecsBar,
} from './hero-shared';
import HeroRevealBubbles from './hero-reveal-bubbles';

/**
 * Variante 1 — Identidad Protagonista
 * - Logo protagonista grande con flotación 3D y sombra elíptica
 * - Fondo difuminado teñido con degradado mesh de --brand-primary y --brand-secondary
 * - Burbujas interactivas en <canvas> con física elástica que revelan la fotografía nítida ("Efecto Ventana")
 */
export default function HeroVariant1({
  institucion,
  portadas,
  currentSlide,
  loading,
  isPaused,
  progressKey,
  slideDuration,
  mousePos,
  logoUrl,
  title,
  description,
  caption,
  getPortadaUrl,
  nextSlide,
  prevSlide,
  goToSlide,
  setIsPaused,
  onMouseMove,
  onMouseLeave,
  heroRef,
}: HeroSharedProps) {
  const activeImageUrl = getPortadaUrl(portadas[currentSlide]);

  return (
    <section
      ref={heroRef}
      onMouseMove={onMouseMove}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={onMouseLeave}
      className="relative w-full min-h-[680px] sm:min-h-[740px] lg:min-h-[820px] overflow-hidden flex flex-col justify-between select-none transition-colors duration-300"
      style={{ backgroundColor: 'var(--brand-surface)' }}
    >
      {/* 1. CAPA BASE DIFUMINADA + VELO DE COLOR INSTITUCIONAL */}
      <div className="absolute inset-0 z-0">
        {portadas.map((portada, idx) => {
          const isActive = idx === currentSlide;
          return (
            <div
              key={portada.portada_id ?? idx}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <img
                src={getPortadaUrl(portada)}
                alt={portada.portada_titulo || 'Portada institucional'}
                className="w-full h-full object-cover object-center blur-md scale-105 transition-transform duration-1000 ease-out"
                style={{
                  transform: isActive
                    ? `scale(1.07) translate3d(${mousePos.x * -0.3}px, ${mousePos.y * -0.3}px, 0)`
                    : 'scale(1.05)',
                }}
              />
            </div>
          );
        })}

        {/* Modo Claro: Base luminosa tintada con ondas/degradados visibles de --brand-primary (22%) y --brand-secondary (18%) */}
        <div
          className="absolute inset-0 z-10 pointer-events-none dark:hidden transition-opacity duration-300"
          style={{
            background:
              'linear-gradient(135deg, color-mix(in srgb, var(--brand-primary) 24%, rgba(255,255,255,0.72)) 0%, color-mix(in srgb, var(--brand-surface) 62%, rgba(255,255,255,0.76)) 48%, color-mix(in srgb, var(--brand-secondary) 20%, rgba(255,255,255,0.72)) 100%)',
          }}
        />

        {/* Modo Oscuro: Base profunda de --brand-tertiary + --brand-primary con halos marcados */}
        <div
          className="absolute inset-0 z-10 pointer-events-none hidden dark:block transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(circle at 18% 22%, color-mix(in srgb, var(--brand-primary) 34%, transparent) 0%, transparent 55%), radial-gradient(circle at 82% 78%, color-mix(in srgb, var(--brand-secondary) 28%, transparent) 0%, transparent 55%), linear-gradient(180deg, color-mix(in srgb, var(--brand-tertiary) 68%, rgba(9,9,11,0.76)) 0%, color-mix(in srgb, var(--brand-primary) 22%, color-mix(in srgb, var(--brand-tertiary) 75%, #09090B)) 100%)',
          }}
        />
      </div>

      {/* 2. CAPA DE BURBUJAS REVELADORAS EN <CANVAS> (Ventanas Nítidas a 60fps) */}
      <HeroRevealBubbles imageUrl={activeImageUrl} className="z-20" />

      {/* 3. HALO RADIAL DE LEGIBILIDAD DETRÁS DEL BLOQUE CENTRAL */}
      <div
        className="absolute inset-0 z-20 pointer-events-none dark:hidden"
        style={{
          background:
            'radial-gradient(ellipse 62% 58% at 50% 48%, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0.25) 60%, transparent 100%)',
        }}
      />
      <div
        className="absolute inset-0 z-20 pointer-events-none hidden dark:block"
        style={{
          background:
            'radial-gradient(ellipse 62% 58% at 50% 48%, color-mix(in srgb, var(--brand-tertiary) 72%, rgba(9,9,11,0.72)) 0%, color-mix(in srgb, var(--brand-tertiary) 35%, transparent) 62%, transparent 100%)',
        }}
      />

      {/* 4. CONTENIDO CENTRAL PROTAGONISTA */}
      <div className="relative z-30 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-8 w-full my-auto flex flex-col items-center text-center">
        {/* Logo Protagonista Grande con Flotación 3D y Sombra Elíptica */}
        <div className="relative mb-7 flex flex-col items-center">
          <div className="relative animate-float-logo">
            {/* Aura luminosa multicolor */}
            <div
              className="absolute -inset-5 rounded-full blur-2xl opacity-85 pointer-events-none"
              style={{
                background:
                  'conic-gradient(from 120deg, var(--brand-primary-glow), var(--brand-secondary-glow), var(--brand-primary-glow))',
              }}
            />
            {/* Anillo orgánico circular translúcido sin caja blanca rígida */}
            <div
              className="relative p-3 sm:p-4 rounded-full border-2 backdrop-blur-md bg-white/25 dark:bg-white/10"
              style={{
                borderColor: 'color-mix(in srgb, var(--brand-primary) 55%, var(--brand-secondary))',
                boxShadow:
                  '0 0 0 6px color-mix(in srgb, var(--brand-primary) 12%, transparent), 0 18px 40px -10px var(--brand-primary-glow)',
              }}
            >
              <HeroLogo
                logoUrl={logoUrl}
                initials={institucion?.institucion_iniciales || 'ARQ'}
                alt={title}
                className="w-28 h-28 sm:w-36 sm:h-36 lg:w-44 lg:h-44"
                imgClassName="w-full h-full object-contain drop-shadow-md"
              />
            </div>
          </div>

          {/* Sombra elíptica debajo del logo sincronizada con la levitación */}
          <div
            className="mt-3 w-28 sm:w-36 h-3.5 rounded-full blur-md animate-float-shadow pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at center, color-mix(in srgb, var(--brand-tertiary) 55%, var(--brand-primary)) 0%, transparent 75%)',
            }}
          />
        </div>

        {/* Badge Universidad / Área con fondo y borde marcados en --brand-primary y punto --brand-secondary */}
        <div
          className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border-2 backdrop-blur-md mb-5 shadow-sm transition-colors duration-300"
          style={{
            backgroundColor: 'var(--brand-primary-soft)',
            borderColor: 'color-mix(in srgb, var(--brand-primary) 55%, transparent)',
          }}
        >
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{
              backgroundColor: 'var(--brand-secondary)',
              boxShadow: '0 0 10px var(--brand-secondary)',
            }}
          />
          <span
            className="text-xs font-bold tracking-wide"
            style={{ color: 'var(--brand-ink)' }}
          >
            Universidad Pública de El Alto · Área de Ciencias y Artes
          </span>
        </div>

        {/* Título Principal con degradado cromático */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] mb-3">
          {loading ? (
            <span className="inline-block h-14 w-64 sm:w-96 bg-stone-400/30 animate-pulse rounded-md" />
          ) : (
            <>
              <span
                className="bg-clip-text text-transparent dark:hidden"
                style={{
                  backgroundImage:
                    'linear-gradient(135deg, var(--brand-tertiary) 0%, var(--brand-primary) 68%, var(--brand-secondary) 100%)',
                }}
              >
                {title}
              </span>
              <span
                className="hidden dark:inline bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    'linear-gradient(135deg, #FFFFFF 12%, var(--brand-primary-light) 62%, var(--brand-secondary-light) 100%)',
                }}
              >
                {title}
              </span>
            </>
          )}
        </h1>

        {/* Subrayado degradado dinámico (--brand-primary → --brand-secondary) */}
        <div
          className="w-28 h-1 rounded-full mb-5"
          style={{
            background: 'linear-gradient(90deg, var(--brand-primary), var(--brand-secondary))',
          }}
        />

        {/* Descripción acotada */}
        <p className="text-base sm:text-lg font-medium leading-relaxed mb-8 max-w-2xl line-clamp-3 transition-colors duration-300 text-[var(--brand-ink)]/90 dark:text-stone-100">
          {loading ? (
            <span className="inline-block h-16 w-full max-w-xl bg-stone-400/30 animate-pulse rounded-md" />
          ) : (
            description
          )}
        </p>

        {/* Botones de Acción */}
        <HeroActionButtons centered />

        {/* Controles minimalistas inferiores + Pie de foto */}
        <div className="mt-8 w-full flex flex-col sm:flex-row items-center justify-center gap-3">
          <HeroCaptionBadge caption={caption} surface="adaptive" />

          {portadas.length > 1 && (
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border-2 backdrop-blur-md shadow-sm transition-colors duration-300"
              style={{
                backgroundColor: 'var(--brand-surface-card)',
                borderColor: 'color-mix(in srgb, var(--brand-primary) 40%, var(--brand-border))',
              }}
            >
              <button
                onClick={prevSlide}
                aria-label="Portada anterior"
                className="p-1 rounded-full transition-colors active:scale-95 hover:bg-[var(--brand-primary-soft)]"
                style={{ color: 'var(--brand-primary-light)' }}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1.5 px-1">
                {portadas.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => goToSlide(idx)}
                    aria-label={`Ir a portada ${idx + 1}`}
                    className="h-2 rounded-full transition-all duration-300"
                    style={{
                      width: idx === currentSlide ? '1.75rem' : '0.45rem',
                      backgroundColor:
                        idx === currentSlide ? 'var(--brand-primary)' : 'var(--brand-secondary-soft)',
                      border:
                        idx === currentSlide
                          ? 'none'
                          : '1px solid color-mix(in srgb, var(--brand-secondary) 45%, transparent)',
                    }}
                  />
                ))}
              </div>

              <span
                className="text-[11px] font-mono font-bold px-1 select-none"
                style={{ color: 'var(--brand-secondary-light)' }}
              >
                {String(currentSlide + 1).padStart(2, '0')} /{' '}
                {String(portadas.length).padStart(2, '0')}
              </span>

              <button
                onClick={nextSlide}
                aria-label="Siguiente portada"
                className="p-1 rounded-full transition-colors active:scale-95 hover:bg-[var(--brand-primary-soft)]"
                style={{ color: 'var(--brand-primary-light)' }}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 5. BARRA DE ESPECIFICACIONES ACADÉMICAS Y PROGRESO */}
      <HeroAcademicSpecsBar
        isPaused={isPaused}
        portadasCount={portadas.length}
        progressKey={progressKey}
        slideDuration={slideDuration}
      />
    </section>
  );
}
