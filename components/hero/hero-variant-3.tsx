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
 * Variante 3 — Editorial / Arquitectónico con Panel Glassmorphism Flotante
 * Protagonismo máximo de las fotografías con panel translúcido cromático en Modo Claro y Oscuro.
 */
export default function HeroVariant3({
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
      className="relative w-full min-h-[640px] sm:min-h-[700px] lg:min-h-[780px] overflow-hidden flex flex-col justify-end select-none transition-colors duration-300"
      style={{ backgroundColor: 'var(--brand-surface)' }}
    >
      {/* 1. Carrusel a pantalla completa */}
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
                alt={portada.portada_titulo || 'Portada arquitectónica'}
                className="w-full h-full object-cover object-center transition-transform duration-1000 ease-out"
                style={{
                  transform: isActive
                    ? `scale(1.03) translate3d(${mousePos.x * -0.45}px, ${mousePos.y * -0.45}px, 0)`
                    : 'scale(1.0)',
                }}
              />
            </div>
          );
        })}

        {/* Modo Claro: fotografía limpia con tinte cromático suave en esquinas */}
        <div
          className="absolute inset-0 z-20 pointer-events-none dark:hidden"
          style={{
            background:
              'linear-gradient(to top, color-mix(in srgb, var(--brand-primary) 22%, rgba(255,255,255,0.45)) 0%, transparent 45%)',
          }}
        />

        {/* Modo Oscuro: velo sutil teñido con --brand-tertiary */}
        <div
          className="absolute inset-0 z-20 pointer-events-none hidden dark:block"
          style={{
            background:
              'linear-gradient(to top, color-mix(in srgb, var(--brand-tertiary) 75%, rgba(9,9,11,0.8)) 0%, color-mix(in srgb, var(--brand-primary) 14%, transparent) 50%, rgba(9,9,11,0.22) 100%)',
          }}
        />
      </div>

      {/* 2. Contenido inferior: Panel Glassmorphism izquierdo + Cápsula de controles derecha */}
      <div className="relative z-30 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-8 sm:pb-10 w-full">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-8">
          {/* Panel flotante glassmorphism con barra vertical de acento degradado */}
          <div
            className="relative w-full lg:max-w-2xl rounded-2xl border-2 backdrop-blur-xl shadow-2xl overflow-hidden transition-colors duration-300 bg-[color-mix(in_srgb,var(--brand-primary)_14%,rgba(255,255,255,0.86))] dark:bg-[color-mix(in_srgb,var(--brand-surface-card)_80%,transparent)]"
            style={{
              borderColor: 'color-mix(in srgb, var(--brand-primary) 38%, var(--brand-border))',
              boxShadow: '0 24px 50px -12px var(--brand-primary-glow)',
            }}
          >
            {/* Barra vertical degradada en el borde izquierdo */}
            <div
              className="absolute inset-y-0 left-0 w-2"
              style={{
                background: 'linear-gradient(180deg, var(--brand-primary), var(--brand-secondary))',
              }}
            />

            <div className="p-6 sm:p-8 pl-7 sm:pl-9">
              {/* Logo compacto + Badge institucional */}
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="p-1.5 rounded-xl border shrink-0 bg-white/85 dark:bg-white/10"
                  style={{ borderColor: 'color-mix(in srgb, var(--brand-primary) 40%, transparent)' }}
                >
                  <HeroLogo
                    logoUrl={logoUrl}
                    initials={institucion?.institucion_iniciales || 'ARQ'}
                    alt={title}
                    className="w-9 h-9 text-xs"
                  />
                </div>
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--brand-primary-soft)',
                    borderColor: 'color-mix(in srgb, var(--brand-primary) 45%, transparent)',
                    color: 'var(--brand-ink)',
                  }}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: 'var(--brand-secondary)' }}
                  />
                  <span>Universidad Pública de El Alto · Ciencias y Artes</span>
                </div>
              </div>

              {/* Título con degradado cromático */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.1] mb-3.5">
                {loading ? (
                  <span className="block h-12 w-3/4 bg-stone-400/30 animate-pulse rounded-md" />
                ) : (
                  <>
                    <span
                      className="bg-clip-text text-transparent dark:hidden"
                      style={{
                        backgroundImage:
                          'linear-gradient(135deg, var(--brand-tertiary) 0%, var(--brand-primary) 72%, var(--brand-secondary) 100%)',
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

              {/* Descripción acotada */}
              <p className="text-sm sm:text-base font-normal leading-relaxed mb-6 line-clamp-3 transition-colors duration-300 text-[var(--brand-ink)]/90 dark:text-stone-200">
                {loading ? (
                  <span className="block h-16 w-full bg-stone-400/30 animate-pulse rounded-md" />
                ) : (
                  description
                )}
              </p>

              {/* Botones principales */}
              <HeroActionButtons compact />
            </div>
          </div>

          {/* Esquina inferior derecha: Logo Protagonista Flotante en escritorio + Pie de foto + Cápsula de controles */}
          <div className="flex flex-col items-start lg:items-end gap-5 shrink-0">
            {/* Logo Protagonista Grande en el costado derecho (solo escritorio para equilibrar el espacio vacío) */}
            <div className="hidden lg:flex flex-col items-center self-center lg:self-end mb-2">
              <div className="relative animate-float-logo">
                {/* Aura luminosa ambiental */}
                <div
                  className="absolute -inset-6 rounded-full blur-2xl opacity-80 pointer-events-none"
                  style={{
                    background:
                      'conic-gradient(from 140deg, var(--brand-primary-glow), var(--brand-secondary-glow), var(--brand-primary-glow))',
                  }}
                />
                {/* Doble anillo luminoso con degradado --brand-primary → --brand-secondary */}
                <div
                  className="relative p-1 rounded-full shadow-2xl"
                  style={{
                    background: 'linear-gradient(135deg, var(--brand-primary), var(--brand-secondary))',
                    boxShadow: '0 24px 55px -12px var(--brand-primary-glow)',
                  }}
                >
                  <div className="p-4 lg:p-5 rounded-full backdrop-blur-md bg-white/80 dark:bg-stone-950/65 border border-white/40 dark:border-white/15">
                    <HeroLogo
                      logoUrl={logoUrl}
                      initials={institucion?.institucion_iniciales || 'CYAH'}
                      alt={title}
                      className="w-40 h-40 lg:w-48 lg:h-48 xl:w-56 xl:h-56"
                      imgClassName="w-full h-full object-contain drop-shadow-lg"
                    />
                  </div>
                </div>
              </div>
              {/* Sombra elíptica de levitación */}
              <div
                className="mt-4 w-36 xl:w-44 h-3.5 rounded-full blur-md animate-float-shadow pointer-events-none"
                style={{
                  background:
                    'radial-gradient(ellipse at center, color-mix(in srgb, var(--brand-tertiary) 65%, var(--brand-primary)) 0%, transparent 75%)',
                }}
              />
            </div>

            <HeroCaptionBadge caption={caption} surface="adaptive" />

            {portadas.length > 1 && (
              <div
                className="rounded-xl border-2 backdrop-blur-xl shadow-lg overflow-hidden transition-colors duration-300 bg-[color-mix(in_srgb,var(--brand-primary)_10%,rgba(255,255,255,0.88))] dark:bg-[color-mix(in_srgb,var(--brand-surface-card)_85%,transparent)]"
                style={{ borderColor: 'color-mix(in srgb, var(--brand-primary) 40%, var(--brand-border))' }}
              >
                <div className="flex items-center gap-3 px-4 py-2.5">
                  <button
                    onClick={prevSlide}
                    aria-label="Portada anterior"
                    className="p-1.5 rounded-lg transition-colors active:scale-95 hover:bg-[var(--brand-primary-soft)]"
                    style={{ color: 'var(--brand-primary-light)' }}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-2">
                    {portadas.map((_, idx) => {
                      const isActive = idx === currentSlide;
                      return (
                        <button
                          key={idx}
                          onClick={() => goToSlide(idx)}
                          aria-label={`Ir a portada ${idx + 1}`}
                          className="flex items-center gap-2 text-xs font-mono transition-colors"
                          style={{
                            color: isActive ? 'var(--brand-secondary-light)' : 'var(--brand-muted)',
                            fontWeight: isActive ? 800 : 500,
                          }}
                        >
                          <span>{String(idx + 1).padStart(2, '0')}</span>
                          {idx < portadas.length - 1 && (
                            <span
                              className="inline-block w-5 h-[2px] rounded-full"
                              style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 35%, transparent)' }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={nextSlide}
                    aria-label="Siguiente portada"
                    className="p-1.5 rounded-lg transition-colors active:scale-95 hover:bg-[var(--brand-primary-soft)]"
                    style={{ color: 'var(--brand-primary-light)' }}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Barra de progreso lineal animada en la cápsula */}
                {!isPaused && (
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
            )}
          </div>
        </div>
      </div>

      {/* 3. Barra de Especificaciones Académicas */}
      <HeroAcademicSpecsBar
        isPaused={isPaused}
        portadasCount={portadas.length}
        progressKey={progressKey}
        slideDuration={slideDuration}
      />
    </section>
  );
}
