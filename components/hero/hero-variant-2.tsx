'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HeroSharedProps } from './types';
import {
  HeroLogo,
  HeroActionButtons,
  HeroCaptionBadge,
  HeroAcademicSpecsBar,
} from './hero-shared';

/**
 * Variante 2 — Split-Screen Moderno (Contenido a la izquierda + Tarjeta Slider a la derecha)
 * Presencia cromática marcada de --brand-primary, --brand-secondary y --brand-tertiary en Modo Claro y Oscuro.
 */
export default function HeroVariant2({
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
  return (
    <section
      ref={heroRef}
      onMouseMove={onMouseMove}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={onMouseLeave}
      className="relative w-full min-h-[640px] lg:min-h-[760px] overflow-hidden flex flex-col justify-between select-none transition-colors duration-300"
      style={{ backgroundColor: 'var(--brand-surface)' }}
    >
      {/* 1. Fondo con degradados cromáticos visibles y grilla arquitectónica */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {/* Modo Claro: base tintada con halos notables de --brand-primary y --brand-secondary */}
        <div
          className="absolute inset-0 dark:hidden"
          style={{
            background:
              'radial-gradient(circle at 12% 20%, color-mix(in srgb, var(--brand-primary) 22%, transparent) 0%, transparent 50%), radial-gradient(circle at 88% 82%, color-mix(in srgb, var(--brand-secondary) 20%, transparent) 0%, transparent 50%), linear-gradient(135deg, color-mix(in srgb, var(--brand-primary) 7%, #FFFFFF) 0%, color-mix(in srgb, var(--brand-secondary) 6%, #FFFFFF) 100%)',
          }}
        />
        {/* Modo Oscuro: base --brand-tertiary + --brand-primary con halos marcados */}
        <div
          className="absolute inset-0 hidden dark:block"
          style={{
            background:
              'radial-gradient(circle at 14% 22%, color-mix(in srgb, var(--brand-primary) 34%, transparent) 0%, transparent 52%), radial-gradient(circle at 86% 78%, color-mix(in srgb, var(--brand-secondary) 28%, transparent) 0%, transparent 52%), linear-gradient(160deg, color-mix(in srgb, var(--brand-primary) 18%, var(--brand-tertiary)) 0%, #09090B 100%)',
          }}
        />
        <div className="absolute inset-0 bg-drafting-grid dark:bg-drafting-grid-dark opacity-50" />
      </div>

      {/* 2. Split-Screen Grid (12 columnas en escritorio) */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 w-full my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Columna Izquierda: Mini-identidad + jerarquía editorial cromática + botones pill */}
          <div className="lg:col-span-6 flex flex-col items-start">
            <div
              className="inline-flex items-center gap-3 px-4 py-2 rounded-2xl border-2 backdrop-blur-md mb-6 shadow-sm transition-colors duration-300"
              style={{
                backgroundColor: 'var(--brand-primary-soft)',
                borderColor: 'color-mix(in srgb, var(--brand-primary) 45%, transparent)',
              }}
            >
              <div
                className="p-1.5 rounded-xl border shrink-0 bg-white/80 dark:bg-white/10"
                style={{ borderColor: 'color-mix(in srgb, var(--brand-primary) 35%, transparent)' }}
              >
                <HeroLogo
                  logoUrl={logoUrl}
                  initials={institucion?.institucion_iniciales || 'ARQ'}
                  alt={title}
                  className="w-9 h-9 text-xs"
                />
              </div>

              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span
                    className="text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: 'var(--brand-ink)' }}
                  >
                    UPEA · Ciencias y Artes
                  </span>
                  {institucion?.institucion_iniciales && (
                    <span
                      className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase"
                      style={{
                        backgroundColor: 'var(--brand-secondary)',
                        color: 'var(--brand-on-secondary)',
                      }}
                    >
                      {institucion.institucion_iniciales}
                    </span>
                  )}
                </div>
                <span
                  className="text-xs font-medium"
                  style={{ color: 'var(--brand-primary-light)' }}
                >
                  Universidad Pública de El Alto
                </span>
              </div>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight leading-[1.08] mb-5">
              {loading ? (
                <span className="block h-14 w-4/5 bg-stone-400/30 animate-pulse rounded-md" />
              ) : (
                <>
                  <span
                    className="bg-clip-text text-transparent dark:hidden"
                    style={{
                      backgroundImage:
                        'linear-gradient(135deg, var(--brand-tertiary) 0%, var(--brand-primary) 75%, var(--brand-secondary) 100%)',
                    }}
                  >
                    {title}
                  </span>
                  <span
                    className="hidden dark:inline bg-clip-text text-transparent"
                    style={{
                      backgroundImage:
                        'linear-gradient(135deg, #FFFFFF 15%, var(--brand-primary-light) 65%, var(--brand-secondary-light) 100%)',
                    }}
                  >
                    {title}
                  </span>
                </>
              )}
            </h1>

            <p className="text-base sm:text-lg font-normal leading-relaxed mb-8 max-w-xl line-clamp-4 transition-colors duration-300 text-[var(--brand-ink)]/85 dark:text-stone-200">
              {loading ? (
                <span className="block h-20 w-full bg-stone-400/30 animate-pulse rounded-md" />
              ) : (
                description
              )}
            </p>

            <HeroActionButtons pill />
          </div>

          {/* Columna Derecha: Tarjeta Slider flotante con marco geométrico desplazado */}
          <div className="lg:col-span-6 w-full relative">
            {/* Marco decorativo trasero desplazado en --brand-primary / --brand-secondary */}
            <div
              className="hidden sm:block absolute -top-3 -right-3 -bottom-3 -left-3 rounded-[2rem] border-2 pointer-events-none transition-colors duration-300 dark:hidden"
              style={{
                backgroundColor: 'var(--brand-primary-soft)',
                borderColor: 'var(--brand-secondary)',
                opacity: 0.75,
                transform: 'translate(12px, 12px)',
              }}
            />
            <div
              className="hidden dark:sm:block absolute -inset-[1px] rounded-[2rem] pointer-events-none opacity-85"
              style={{
                background: 'linear-gradient(135deg, var(--brand-primary), var(--brand-secondary))',
                transform: 'translate(12px, 12px)',
                mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                maskComposite: 'exclude',
                padding: '2px',
              }}
            />

            <div
              className="relative aspect-[16/11] sm:aspect-[16/10] lg:aspect-[5/4] w-full rounded-3xl overflow-hidden border-2 bg-stone-900 shadow-[0_24px_60px_-15px_var(--brand-primary-glow)]"
              style={{ borderColor: 'color-mix(in srgb, var(--brand-primary) 45%, var(--brand-border))' }}
            >
              {portadas.map((portada, idx) => {
                const isActive = idx === currentSlide;
                return (
                  <div
                    key={portada.portada_id ?? idx}
                    className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                      isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                    }`}
                  >
                    <img
                      src={getPortadaUrl(portada)}
                      alt={portada.portada_titulo || 'Portada institucional'}
                      className="w-full h-full object-cover object-center transition-transform duration-700 ease-out"
                      style={{
                        transform: isActive
                          ? `scale(1.03) translate3d(${mousePos.x * -0.35}px, ${mousePos.y * -0.35}px, 0)`
                          : 'scale(1.0)',
                      }}
                    />
                  </div>
                );
              })}

              {/* Viñeta inferior discreta para controles */}
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-stone-950/75 via-stone-950/20 to-transparent z-20 pointer-events-none" />

              {/* Pie de portada y controles en la esquina inferior */}
              <div className="absolute inset-x-4 bottom-4 z-30 flex flex-wrap items-center justify-between gap-3">
                <HeroCaptionBadge caption={caption} surface="on-dark" />

                {portadas.length > 1 && (
                  <div
                    className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-950/85 border backdrop-blur-md"
                    style={{ borderColor: 'color-mix(in srgb, var(--brand-primary) 50%, rgba(255,255,255,0.2))' }}
                  >
                    <button
                      onClick={prevSlide}
                      aria-label="Portada anterior"
                      className="p-1 rounded-full text-stone-200 hover:text-white hover:bg-white/10 transition-colors active:scale-95"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    <div className="hidden sm:flex items-center gap-1 px-1">
                      {portadas.map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() => goToSlide(idx)}
                          aria-label={`Ir a diapositiva ${idx + 1}`}
                          className="h-1.5 rounded-full transition-all duration-300"
                          style={{
                            width: idx === currentSlide ? '1.35rem' : '0.375rem',
                            backgroundColor:
                              idx === currentSlide
                                ? 'var(--brand-primary-light)'
                                : 'rgba(255,255,255,0.35)',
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
                      className="p-1 rounded-full text-stone-200 hover:text-white hover:bg-white/10 transition-colors active:scale-95"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Barra de progreso en el borde inferior de la tarjeta */}
              {portadas.length > 1 && !isPaused && (
                <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/15 z-30 overflow-hidden">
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
          </div>
        </div>
      </div>

      {/* 3. Barra de Especificaciones Académicas */}
      <HeroAcademicSpecsBar
        showProgress={false}
        isPaused={isPaused}
        portadasCount={portadas.length}
        progressKey={progressKey}
        slideDuration={slideDuration}
      />
    </section>
  );
}
