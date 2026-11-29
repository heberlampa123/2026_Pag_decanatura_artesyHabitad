'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ChevronDown,
  ExternalLink,
  MapPin,
  Search,
  Loader2,
  Link2,
} from 'lucide-react';
import {
  api,
  CarreraEnriquecida,
  LinkExterno,
  getContrastTextColor,
} from '@/lib/api';

interface CarrerasSectionProps {
  mode?: 'summary' | 'full';
}

export default function CarrerasSection({ mode = 'summary' }: CarrerasSectionProps) {
  const [carreras, setCarreras] = useState<CarreraEnriquecida[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      try {
        const data = await api.area.getCarrerasDelArea(6);
        if (isMounted) {
          setCarreras(data);
        }
      } catch (err) {
        console.error('Error cargando carreras del área:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    load();
    return () => {
      isMounted = false;
    };
  }, []);

  const filtered =
    mode === 'full' && search.trim()
      ? carreras.filter(
          (c) =>
            c.carrera.toLowerCase().includes(search.toLowerCase()) ||
            c.nombre_simple.toLowerCase().includes(search.toLowerCase()) ||
            c.institucion_iniciales.toLowerCase().includes(search.toLowerCase())
        )
      : carreras;

  const gridColsClass =
    filtered.length <= 2
      ? 'grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto'
      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto';

  return (
    <section
      id="carreras"
      className="relative py-20 sm:py-24 border-b overflow-hidden transition-colors duration-300"
      style={{
        backgroundColor: 'var(--brand-surface)',
        borderColor: 'var(--brand-border)',
      }}
    >
      <div className="absolute inset-0 bg-drafting-grid dark:bg-drafting-grid-dark opacity-45 pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Encabezado limpio inspirado en /Carreras de upea.bo */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span
            className="inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-3 border"
            style={{
              backgroundColor: 'var(--brand-primary-soft)',
              borderColor: 'color-mix(in srgb, var(--brand-primary) 40%, transparent)',
              color: 'var(--brand-primary-light)',
            }}
          >
            ÁREA
          </span>

          <h2
            className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight uppercase"
            style={{ color: 'var(--brand-ink)' }}
          >
            CIENCIAS Y ARTES DEL HÁBITAT
          </h2>

          {/* Subrayado degradado curvo/orgánico */}
          <div className="mt-4 flex justify-center">
            <div
              className="w-32 h-1.5 rounded-full"
              style={{
                background: 'linear-gradient(90deg, var(--brand-primary), var(--brand-secondary))',
              }}
            />
          </div>

          <p
            className="mt-4 text-sm sm:text-base leading-relaxed"
            style={{ color: 'var(--brand-muted)' }}
          >
            Carreras asociadas que integran la Decanatura del Área de Ciencias y Artes del Hábitat de la
            Universidad Pública de El Alto.
          </p>

          {mode === 'full' && (
            <div className="mt-6 max-w-sm mx-auto relative">
              <Search
                className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--brand-muted)' }}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar carrera..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm outline-none transition-colors"
                style={{
                  backgroundColor: 'var(--brand-surface-card)',
                  borderColor: 'var(--brand-border)',
                  color: 'var(--brand-ink)',
                }}
              />
            </div>
          )}
        </div>

        {/* Grid de tarjetas */}
        {loading ? (
          <div className="py-16 flex justify-center">
            <div
              className="inline-flex items-center gap-3 px-5 py-3 rounded-xl border shadow-sm"
              style={{
                backgroundColor: 'var(--brand-surface-card)',
                borderColor: 'var(--brand-border)',
                color: 'var(--brand-ink)',
              }}
            >
              <Loader2 className="w-5 h-5 animate-spin" style={{ color: 'var(--brand-primary)' }} />
              <span className="text-sm font-medium">Cargando carreras del Área...</span>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div
            className="rounded-2xl border p-10 text-center max-w-xl mx-auto"
            style={{
              backgroundColor: 'var(--brand-surface-card)',
              borderColor: 'var(--brand-border)',
              color: 'var(--brand-muted)',
            }}
          >
            No se encontraron carreras que coincidan con tu búsqueda.
          </div>
        ) : (
          <div className={`grid gap-8 ${gridColsClass}`}>
            {filtered.map((c) => (
              <CarreraCard key={c.institucion_id} carrera={c} />
            ))}
          </div>
        )}

        {mode === 'summary' && !loading && carreras.length > 0 && (
          <div className="mt-12 text-center">
            <Link
              href="/carreras"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold border transition-all duration-200 hover:bg-[var(--brand-primary-soft)]"
              style={{
                borderColor: 'var(--brand-border)',
                color: 'var(--brand-ink)',
                backgroundColor: 'var(--brand-surface-card)',
              }}
            >
              <span>Explorar todas las carreras del Área</span>
              <ArrowRight className="w-4 h-4" style={{ color: 'var(--brand-secondary)' }} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

function CarreraCard({ carrera }: { carrera: CarreraEnriquecida }) {
  const [logoError, setLogoError] = useState(false);
  const [linksOpen, setLinksOpen] = useState(false);
  const [links, setLinks] = useState<LinkExterno[]>([]);
  const [linksLoaded, setLinksLoaded] = useState(false);

  const primary = carrera.colorinstitucion?.color_primario || 'var(--brand-primary)';
  const secondary = carrera.colorinstitucion?.color_secundario || 'var(--brand-secondary)';
  const onPrimary = carrera.colorinstitucion?.color_primario
    ? getContrastTextColor(carrera.colorinstitucion.color_primario)
    : 'var(--brand-on-primary)';

  const handleToggleLinks = async () => {
    const next = !linksOpen;
    setLinksOpen(next);
    if (next && !linksLoaded) {
      setLinksLoaded(true);
      const data = await api.area.getCarreraLinks(carrera.institucion_id);
      setLinks(data);
    }
  };

  return (
    <article
      className="group rounded-2xl border overflow-visible shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between mt-10"
      style={{
        backgroundColor: 'var(--brand-surface-card)',
        borderColor: 'var(--brand-border)',
      }}
    >
      <div className="px-6 pb-6 pt-4 flex flex-col items-center text-center">
        {/* Logo sobresaliente en grande en la parte superior */}
        <Link
          href={`/carreras/${carrera.institucion_id}`}
          className="-mt-14 mb-5 w-28 h-28 sm:w-32 sm:h-32 rounded-2xl border-2 flex items-center justify-center overflow-hidden bg-white dark:bg-stone-900 shadow-lg transition-transform duration-300 group-hover:scale-105"
          style={{
            borderColor: `color-mix(in srgb, ${primary} 50%, var(--brand-border))`,
            boxShadow: '0 14px 32px -10px var(--brand-primary-glow)',
          }}
        >
          {carrera.logoUrl && !logoError ? (
            <img
              src={carrera.logoUrl}
              alt={carrera.carrera}
              className="w-full h-full object-contain p-2.5"
              onError={() => setLogoError(true)}
            />
          ) : (
            <span className="text-2xl font-extrabold" style={{ color: primary }}>
              {carrera.institucion_iniciales}
            </span>
          )}
        </Link>

        {/* Etiquetas discretas de tipo_gestion y sede */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
          <span
            className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border"
            style={{
              backgroundColor: 'var(--brand-primary-soft)',
              borderColor: 'color-mix(in srgb, var(--brand-primary) 35%, transparent)',
              color: 'var(--brand-primary-light)',
            }}
          >
            {carrera.tipo_gestion}
          </span>
          <span
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border"
            style={{
              backgroundColor: 'var(--brand-surface)',
              borderColor: 'var(--brand-border)',
              color: 'var(--brand-muted)',
            }}
          >
            <MapPin className="w-3 h-3" style={{ color: secondary }} />
            <span>{carrera.sede}</span>
          </span>
        </div>

        {/* Nombre completo y nombre corto */}
        <h3
          className="text-xl sm:text-2xl font-extrabold tracking-tight"
          style={{ color: 'var(--brand-ink)' }}
        >
          <Link
            href={`/carreras/${carrera.institucion_id}`}
            className="hover:underline underline-offset-4"
          >
            {carrera.carrera}
          </Link>
        </h3>
        <span
          className="text-xs font-semibold uppercase tracking-wider mt-1 mb-5 block"
          style={{ color: 'var(--brand-muted)' }}
        >
          {carrera.nombre_simple} · {carrera.institucion_iniciales}
        </span>

        {/* Botón principal: Más Información → */}
        <Link
          href={`/carreras/${carrera.institucion_id}`}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold shadow-sm transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
          style={{
            backgroundColor: 'var(--brand-primary)',
            color: 'var(--brand-on-primary)',
            boxShadow: '0 8px 20px -6px var(--brand-primary-glow)',
          }}
        >
          <span>Más Información</span>
          <ArrowRight className="w-4 h-4" />
        </Link>

        {/* Acordeón de Enlaces Directos (inspirado en AreasyCarreras.vue) */}
        <div
          className="w-full mt-4 rounded-xl border overflow-hidden text-left"
          style={{
            borderColor: 'var(--brand-border)',
            backgroundColor: 'var(--brand-surface)',
          }}
        >
          <button
            type="button"
            onClick={handleToggleLinks}
            aria-expanded={linksOpen}
            className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-semibold transition-colors hover:bg-[var(--brand-primary-soft)]"
            style={{ color: 'var(--brand-ink)' }}
          >
            <span className="inline-flex items-center gap-2">
              <Link2 className="w-3.5 h-3.5" style={{ color: secondary }} />
              <span>Enlaces</span>
            </span>
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${
                linksOpen ? 'rotate-180' : ''
              }`}
              style={{ color: 'var(--brand-muted)' }}
            />
          </button>

          {linksOpen && (
            <div
              className="px-4 py-3 border-t space-y-2"
              style={{ borderColor: 'var(--brand-border)' }}
            >
              {!linksLoaded ? (
                <p className="text-xs" style={{ color: 'var(--brand-muted)' }}>
                  Cargando enlaces...
                </p>
              ) : links.length > 0 ? (
                links.map((lnk) => (
                  <a
                    key={lnk.id_link}
                    href={lnk.url_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors hover:brightness-110"
                    style={{
                      backgroundColor: primary,
                      color: onPrimary,
                    }}
                  >
                    <span className="truncate">{lnk.nombre}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0 ml-2" />
                  </a>
                ))
              ) : (
                <div className="flex flex-wrap gap-2">
                  {carrera.institucion_facebook && (
                    <a
                      href={carrera.institucion_facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border hover:bg-[var(--brand-primary-soft)]"
                      style={{
                        borderColor: 'var(--brand-border)',
                        color: 'var(--brand-ink)',
                      }}
                    >
                      <span>Facebook Oficial</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  <Link
                    href={`/carreras/${carrera.institucion_id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border hover:bg-[var(--brand-primary-soft)]"
                    style={{
                      borderColor: 'var(--brand-border)',
                      color: 'var(--brand-ink)',
                    }}
                  >
                    <span>Ver ficha completa</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
