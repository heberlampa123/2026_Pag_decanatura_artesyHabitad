'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Target,
  Eye,
  GraduationCap,
  Network,
  Download,
  ExternalLink,
  X,
  Maximize2,
  CheckCircle2,
  Building2,
  Layers,
  Sparkles,
  Compass,
} from 'lucide-react';
import { api, utils, DescripcionInstitucion } from '@/lib/api';
import { sanitizeHtml } from '@/lib/sanitize';

export default function About() {
  const [institucion, setInstitucion] = useState<DescripcionInstitucion | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAssembled, setIsAssembled] = useState(false);
  const [showOrganigramModal, setShowOrganigramModal] = useState(false);
  const [activePiece, setActivePiece] = useState<number | null>(null);

  // Contadores animados
  const [counts, setCounts] = useState({ years: 0, students: 0, graduates: 0, accreditation: 0 });
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let isMounted = true;
    const cargar = async () => {
      try {
        const data = await api.institution.getCurrentPrincipal();
        if (isMounted) {
          setInstitucion(data);
        }
      } catch (error) {
        console.error('Error cargando datos institucionales:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    cargar();
    return () => {
      isMounted = false;
    };
  }, []);

  // IntersectionObserver para ensamblar el rompecabezas y activar contadores al scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsAssembled(true);

            // Animación de contadores de impacto
            const duration = 1800;
            const steps = 36;
            const stepTime = duration / steps;
            let currentStep = 0;

            const timer = setInterval(() => {
              currentStep++;
              const progress = currentStep / steps;
              const easeOut = 1 - Math.pow(1 - progress, 3);

              setCounts({
                years: Math.round(25 * easeOut),
                students: Math.round(3500 * easeOut),
                graduates: Math.round(1200 * easeOut),
                accreditation: Math.round(100 * easeOut),
              });

              if (currentStep >= steps) {
                clearInterval(timer);
              }
            }, stepTime);

            observer.disconnect();
          }
        });
      },
      { threshold: 0.15 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, [loading]);

  if (loading) {
    return (
      <section
        className="py-20 border-b transition-colors duration-300"
        style={{
          backgroundColor: 'var(--brand-surface)',
          borderColor: 'var(--brand-border)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 text-center text-sm">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border shadow-sm"
            style={{
              backgroundColor: 'var(--brand-surface-card)',
              borderColor: 'var(--brand-border)',
              color: 'var(--brand-ink)',
            }}
          >
            <span
              className="w-2 h-2 rounded-full animate-ping"
              style={{ backgroundColor: 'var(--brand-primary)' }}
            />
            <span>Cargando identidad y estructura institucional...</span>
          </div>
        </div>
      </section>
    );
  }

  if (!institucion) return null;

  const organigramaUrl = institucion.institucion_organigrama
    ? utils.buildImageUrl(institucion.institucion_organigrama)
    : null;
  const isOrganigramaPdf = organigramaUrl ? /\.pdf(\?.*)?$/i.test(organigramaUrl) : false;

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative py-20 sm:py-28 border-b overflow-hidden transition-colors duration-300"
      style={{
        backgroundColor: 'var(--brand-surface)',
        borderColor: 'var(--brand-border)',
      }}
    >
      {/* Fondo técnico con retícula de plano adaptada al tema */}
      <div className="absolute inset-0 bg-drafting-grid dark:bg-drafting-grid-dark opacity-50 pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Cabecera Editorial */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-2xl">
            <div
              className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest mb-2.5 font-semibold"
              style={{ color: 'var(--brand-secondary-light)' }}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: 'var(--brand-primary)' }}
              />
              <span>IDENTIDAD // ENSAMBLE INSTITUCIONAL</span>
            </div>
            <h2
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12]"
              style={{ color: 'var(--brand-ink)' }}
            >
              Estructura, Propósito y Excelencia Académica
            </h2>
          </div>

          <p
            className="text-sm max-w-md font-normal leading-relaxed"
            style={{ color: 'var(--brand-muted)' }}
          >
            Las cuatro columnas fundamentales que articulan la visión transformadora de la Decanatura del
            Área de Ciencias y Artes del Hábitat (UPEA).
          </p>
        </div>

        {/* ROMPECABEZAS ENSAMBLABLE (4 PIEZAS CARDINALES) */}
        <div
          className={`puzzle-container grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 mb-16 ${
            isAssembled ? 'puzzle-assembled' : 'puzzle-pending'
          }`}
        >
          {/* PIEZA 01: MISIÓN INSTITUCIONAL (NW) */}
          <article
            onMouseEnter={() => setActivePiece(1)}
            onMouseLeave={() => setActivePiece(null)}
            className="puzzle-piece puzzle-piece-nw relative rounded-2xl border p-8 sm:p-10 shadow-sm flex flex-col justify-between group transition-all duration-300 hover:shadow-xl"
            style={{
              backgroundColor: 'var(--brand-surface-card)',
              borderColor: activePiece === 1 ? 'var(--brand-primary)' : 'var(--brand-border)',
            }}
          >
            {/* Pestaña de encastre arquitectónico (Machihembrado) */}
            <div
              className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 w-3 h-10 border-y border-r rounded-r-md z-10"
              style={{
                backgroundColor: 'var(--brand-surface-card)',
                borderColor: 'var(--brand-border)',
              }}
            />

            <div>
              <div className="flex items-center justify-between mb-6">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center shadow-md transition-transform duration-200 group-hover:scale-105"
                  style={{
                    backgroundColor: 'var(--brand-primary)',
                    color: 'var(--brand-on-primary)',
                  }}
                >
                  <Target className="w-6 h-6 stroke-[2]" />
                </div>
                <span
                  className="text-[11px] font-mono tracking-wider font-bold"
                  style={{ color: 'var(--brand-primary-light)' }}
                >
                  PIEZA 01 // MISIÓN
                </span>
              </div>

              <span
                className="text-xs uppercase tracking-wider font-semibold block mb-1.5"
                style={{ color: 'var(--brand-muted)' }}
              >
                Propósito Fundamental
              </span>
              <h3
                className="text-2xl font-bold mb-4 tracking-tight"
                style={{ color: 'var(--brand-ink)' }}
              >
                Misión Institucional
              </h3>

              <div
                className="text-base leading-relaxed content-html"
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(institucion.institucion_mision),
                }}
              />
            </div>

            <div
              className="pt-6 mt-6 border-t flex items-center justify-between text-xs"
              style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-muted)' }}
            >
              <span className="font-mono">ENGRANAJE A-01</span>
              <span className="flex items-center gap-1 font-medium" style={{ color: 'var(--brand-ink)' }}>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                Vigente y Aprobada
              </span>
            </div>
          </article>

          {/* PIEZA 02: VISIÓN INSTITUCIONAL (NE) */}
          <article
            onMouseEnter={() => setActivePiece(2)}
            onMouseLeave={() => setActivePiece(null)}
            className="puzzle-piece puzzle-piece-ne relative rounded-2xl border p-8 sm:p-10 shadow-sm flex flex-col justify-between group transition-all duration-300 hover:shadow-xl"
            style={{
              backgroundColor: 'var(--brand-surface-card)',
              borderColor: activePiece === 2 ? 'var(--brand-secondary)' : 'var(--brand-border)',
            }}
          >
            {/* Pestaña de encastre arquitectónico (Machihembrado inferior) */}
            <div
              className="hidden lg:block absolute -bottom-3 left-1/2 -translate-x-1/2 h-3 w-10 border-x border-b rounded-b-md z-10"
              style={{
                backgroundColor: 'var(--brand-surface-card)',
                borderColor: 'var(--brand-border)',
              }}
            />

            <div>
              <div className="flex items-center justify-between mb-6">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center shadow-md transition-transform duration-200 group-hover:scale-105"
                  style={{
                    backgroundColor: 'var(--brand-secondary)',
                    color: 'var(--brand-on-secondary)',
                  }}
                >
                  <Eye className="w-6 h-6 stroke-[2]" />
                </div>
                <span
                  className="text-[11px] font-mono tracking-wider font-bold"
                  style={{ color: 'var(--brand-secondary-light)' }}
                >
                  PIEZA 02 // VISIÓN
                </span>
              </div>

              <span
                className="text-xs uppercase tracking-wider font-semibold block mb-1.5"
                style={{ color: 'var(--brand-muted)' }}
              >
                Horizonte y Liderazgo
              </span>
              <h3
                className="text-2xl font-bold mb-4 tracking-tight"
                style={{ color: 'var(--brand-ink)' }}
              >
                Visión de Futuro
              </h3>

              <div
                className="text-base leading-relaxed content-html"
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(institucion.institucion_vision),
                }}
              />
            </div>

            <div
              className="pt-6 mt-6 border-t flex items-center justify-between text-xs"
              style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-muted)' }}
            >
              <span className="font-mono">ENGRANAJE B-02</span>
              <span className="flex items-center gap-1 font-medium" style={{ color: 'var(--brand-ink)' }}>
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Proyección 2026-2030
              </span>
            </div>
          </article>

          {/* PIEZA 03: OBJETIVOS Y PERFIL PROFESIONAL (SW) */}
          <article
            onMouseEnter={() => setActivePiece(3)}
            onMouseLeave={() => setActivePiece(null)}
            className="puzzle-piece puzzle-piece-sw relative rounded-2xl border p-8 sm:p-10 shadow-sm flex flex-col justify-between group transition-all duration-300 hover:shadow-xl"
            style={{
              backgroundColor: 'var(--brand-surface-card)',
              borderColor: activePiece === 3 ? 'var(--brand-primary)' : 'var(--brand-border)',
            }}
          >
            <div>
              <div className="flex items-center justify-between mb-6">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center shadow-md transition-transform duration-200 group-hover:scale-105"
                  style={{
                    backgroundColor: 'var(--brand-primary)',
                    color: 'var(--brand-on-primary)',
                  }}
                >
                  <GraduationCap className="w-6 h-6 stroke-[2]" />
                </div>
                <span
                  className="text-[11px] font-mono tracking-wider font-bold"
                  style={{ color: 'var(--brand-primary-light)' }}
                >
                  PIEZA 03 // COMPETENCIAS
                </span>
              </div>

              <span
                className="text-xs uppercase tracking-wider font-semibold block mb-1.5"
                style={{ color: 'var(--brand-muted)' }}
              >
                Perfil de Formación
              </span>
              <h3
                className="text-2xl font-bold mb-4 tracking-tight"
                style={{ color: 'var(--brand-ink)' }}
              >
                Objetivos y Campo Profesional
              </h3>

              <div
                className="text-base leading-relaxed content-html"
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(institucion.institucion_objetivos),
                }}
              />
            </div>

            <div
              className="pt-6 mt-6 border-t flex items-center justify-between text-xs"
              style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-muted)' }}
            >
              <span className="font-mono">ENGRANAJE C-03</span>
              <span className="font-medium" style={{ color: 'var(--brand-ink)' }}>
                Habilidades Proyectuales & Técnicas
              </span>
            </div>
          </article>

          {/* PIEZA 04: ESTRUCTURA Y ORGANIGRAMA INSTITUCIONAL (SE) */}
          <article
            onMouseEnter={() => setActivePiece(4)}
            onMouseLeave={() => setActivePiece(null)}
            className="puzzle-piece puzzle-piece-se relative rounded-2xl border p-8 sm:p-10 shadow-sm flex flex-col justify-between group transition-all duration-300 hover:shadow-xl"
            style={{
              backgroundColor: 'var(--brand-surface-card)',
              borderColor: activePiece === 4 ? 'var(--brand-secondary)' : 'var(--brand-border)',
            }}
          >
            <div>
              <div className="flex items-center justify-between mb-6">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center shadow-md transition-transform duration-200 group-hover:scale-105"
                  style={{
                    backgroundColor: 'var(--brand-secondary)',
                    color: 'var(--brand-on-secondary)',
                  }}
                >
                  <Network className="w-6 h-6 stroke-[2]" />
                </div>
                <span
                  className="text-[11px] font-mono tracking-wider font-bold"
                  style={{ color: 'var(--brand-secondary-light)' }}
                >
                  PIEZA 04 // ORGANIZACIÓN
                </span>
              </div>

              <span
                className="text-xs uppercase tracking-wider font-semibold block mb-1.5"
                style={{ color: 'var(--brand-muted)' }}
              >
                Estructura de Gobierno
              </span>
              <h3
                className="text-2xl font-bold mb-3 tracking-tight"
                style={{ color: 'var(--brand-ink)' }}
              >
                Organigrama Institucional
              </h3>

              <p
                className="text-sm sm:text-base leading-relaxed mb-6 font-normal"
                style={{ color: 'var(--brand-muted)' }}
              >
                Disposición jerárquica y funcional de decanatura, direcciones, comités académicos,
                sociedades científicas y áreas de investigación del Área de Ciencias y Artes del Hábitat.
              </p>

              {/* Tarjeta de estado y previsualización del organigrama */}
              <div
                className="rounded-xl border p-4 mb-4 flex items-center justify-between gap-4"
                style={{
                  backgroundColor: 'var(--brand-surface)',
                  borderColor: 'var(--brand-border)',
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg border flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'var(--brand-primary-soft)',
                      borderColor: 'var(--brand-border)',
                      color: 'var(--brand-primary-light)',
                    }}
                  >
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold" style={{ color: 'var(--brand-ink)' }}>
                      Estructura Orgánica Oficial
                    </p>
                    <p className="text-[11px]" style={{ color: 'var(--brand-muted)' }}>
                      {organigramaUrl ? 'Documento digital disponible' : 'Esquema universitario estándar'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setShowOrganigramModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border active:scale-95 shadow-sm transition-all hover:bg-[var(--brand-primary-soft)]"
                  style={{
                    backgroundColor: 'var(--brand-surface-card)',
                    borderColor: 'var(--brand-border)',
                    color: 'var(--brand-ink)',
                  }}
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Ver</span>
                </button>
              </div>
            </div>

            <div
              className="pt-4 border-t flex flex-wrap items-center justify-between gap-3"
              style={{ borderColor: 'var(--brand-border)' }}
            >
              <span className="text-xs font-mono" style={{ color: 'var(--brand-muted)' }}>
                ENGRANAJE D-04
              </span>

              {organigramaUrl ? (
                <a
                  href={organigramaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-150 active:scale-95 shadow-sm hover:brightness-110"
                  style={{
                    backgroundColor: 'var(--brand-primary)',
                    color: 'var(--brand-on-primary)',
                  }}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Descargar Organigrama</span>
                </a>
              ) : (
                <button
                  onClick={() => setShowOrganigramModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium border active:scale-95 shadow-sm transition-all hover:bg-[var(--brand-primary-soft)]"
                  style={{
                    backgroundColor: 'var(--brand-surface)',
                    borderColor: 'var(--brand-border)',
                    color: 'var(--brand-ink)',
                  }}
                >
                  <span>Consultar Estructura</span>
                </button>
              )}
            </div>
          </article>
        </div>

        {/* INDICADORES DE IMPACTO Y CONTADORES ANIMADOS */}
        <div
          className="rounded-2xl border p-8 sm:p-10 shadow-sm"
          style={{
            backgroundColor: 'var(--brand-surface-card)',
            borderColor: 'var(--brand-border)',
          }}
        >
          <div
            className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-y sm:divide-y-0 sm:divide-x"
            style={{ borderColor: 'var(--brand-border)' }}
          >
            <div className="text-center sm:text-left">
              <p
                className="text-3xl sm:text-4xl font-extrabold tracking-tight"
                style={{ color: 'var(--brand-primary-light)' }}
              >
                +{counts.years}
              </p>
              <p
                className="text-xs font-semibold uppercase tracking-wider mt-1"
                style={{ color: 'var(--brand-ink)' }}
              >
                Años de Trayectoria
              </p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--brand-muted)' }}>
                Formando líderes en El Alto
              </p>
            </div>

            <div className="text-center sm:text-left sm:pl-8 pt-4 sm:pt-0" style={{ borderColor: 'var(--brand-border)' }}>
              <p
                className="text-3xl sm:text-4xl font-extrabold tracking-tight"
                style={{ color: 'var(--brand-secondary-light)' }}
              >
                {counts.students.toLocaleString()}+
              </p>
              <p
                className="text-xs font-semibold uppercase tracking-wider mt-1"
                style={{ color: 'var(--brand-ink)' }}
              >
                Comunidad Universitaria
              </p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--brand-muted)' }}>
                Estudiantes activos
              </p>
            </div>

            <div className="text-center sm:text-left sm:pl-8 pt-4 sm:pt-0" style={{ borderColor: 'var(--brand-border)' }}>
              <p
                className="text-3xl sm:text-4xl font-extrabold tracking-tight"
                style={{ color: 'var(--brand-ink)' }}
              >
                {counts.graduates.toLocaleString()}+
              </p>
              <p
                className="text-xs font-semibold uppercase tracking-wider mt-1"
                style={{ color: 'var(--brand-ink)' }}
              >
                Profesionales Titulados
              </p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--brand-muted)' }}>
                Aportando al desarrollo nacional
              </p>
            </div>

            <div className="text-center sm:text-left sm:pl-8 pt-4 sm:pt-0" style={{ borderColor: 'var(--brand-border)' }}>
              <p
                className="text-3xl sm:text-4xl font-extrabold tracking-tight"
                style={{ color: 'var(--brand-primary-light)' }}
              >
                {counts.accreditation}%
              </p>
              <p
                className="text-xs font-semibold uppercase tracking-wider mt-1"
                style={{ color: 'var(--brand-ink)' }}
              >
                Calidad Académica
              </p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--brand-muted)' }}>
                Compromiso con la excelencia
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL INTERACTIVO PARA ORGANIGRAMA */}
      {showOrganigramModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setShowOrganigramModal(false)}
        >
          <div
            className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cabecera del Modal */}
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-stone-50">
              <div className="flex items-center gap-3">
                <Network className="w-5 h-5 text-stone-700" />
                <div>
                  <h4 className="text-base font-bold text-stone-900">
                    Organigrama Institucional Oficial
                  </h4>
                  <p className="text-xs text-stone-500">
                    {institucion.institucion_nombre} · Universidad Pública de El Alto
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {organigramaUrl && (
                  <a
                    href={organigramaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-stone-700 bg-white border border-stone-300 hover:bg-stone-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Descargar</span>
                  </a>
                )}
                <button
                  onClick={() => setShowOrganigramModal(false)}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Contenido / Visor */}
            <div className="p-6 overflow-y-auto flex-1 flex items-center justify-center bg-stone-100 min-h-[360px]">
              {organigramaUrl ? (
                isOrganigramaPdf ? (
                  <iframe
                    src={organigramaUrl}
                    title="Organigrama Institucional PDF"
                    className="w-full h-[65vh] rounded-lg border border-stone-200 bg-white shadow-sm"
                  />
                ) : (
                  <img
                    src={organigramaUrl}
                    alt="Organigrama Institucional"
                    className="max-w-full max-h-[65vh] object-contain rounded-lg border border-stone-200 bg-white p-2 shadow-sm"
                  />
                )
              ) : (
                <div className="text-center max-w-md p-8 bg-white rounded-xl border border-stone-200 shadow-sm">
                  <div className="w-12 h-12 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-4 text-stone-600">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <h5 className="text-base font-bold text-stone-900 mb-1">
                    Estructura Jerárquica del Área
                  </h5>
                  <p className="text-xs text-stone-600 mb-6 leading-relaxed">
                    La administración central actualizará el documento gráfico oficial del organigrama.
                    La línea de mando institucional se rige por:
                  </p>
                  <div className="text-left text-xs space-y-2 text-stone-700 bg-stone-50 p-4 rounded-lg border border-stone-200">
                    <p className="font-semibold text-stone-900">1. Honorable Consejo de Carrera</p>
                    <p className="pl-4">2. Dirección de Carrera y Decanato de Área</p>
                    <p className="pl-8">3. Coordinación Académica y Comisiones Docente-Estudiantil</p>
                    <p className="pl-12">4. Sociedades Científicas y Gabinetes de Taller</p>
                  </div>
                </div>
              )}
            </div>

            {/* Pie del Modal */}
            <div className="px-6 py-3 border-t border-stone-200 bg-stone-50 flex items-center justify-between text-xs text-stone-500">
              <span>Resolución Rectoral UPEA</span>
              <button
                onClick={() => setShowOrganigramModal(false)}
                className="px-4 py-1.5 rounded-md text-xs font-semibold text-stone-700 bg-white border border-stone-300 hover:bg-stone-100 transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
