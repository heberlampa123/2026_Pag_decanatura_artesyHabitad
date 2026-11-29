'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ChevronDown,
  Mail,
  Phone,
  MapPin,
  Facebook,
  Youtube,
  Twitter,
  Send,
  ExternalLink,
  FileText,
  Download,
  User,
} from 'lucide-react';
import {
  CarreraDetalleCompleto,
  getContrastTextColor,
  utils,
} from '@/lib/api';
import { sanitizeHtml } from '@/lib/sanitize';
import { isTelegramUrl } from './carrera-modal';

interface CarreraDetalleViewProps {
  data: CarreraDetalleCompleto;
}

export default function CarreraDetalleView({ data }: CarreraDetalleViewProps) {
  const { descripcion, autoridad, portada, linksExternos, logoUrl } = data;
  const [logoError, setLogoError] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<'mision' | 'vision' | 'objetivos' | 'sobre' | null>('mision');

  const colorObj = descripcion.colorinstitucion?.[0];
  const primary = colorObj?.color_primario || 'var(--brand-primary)';
  const secondary = colorObj?.color_secundario || 'var(--brand-secondary)';
  const onPrimary = colorObj?.color_primario
    ? getContrastTextColor(colorObj.color_primario)
    : 'var(--brand-on-primary)';

  const heroBgUrl =
    portada.length > 0 && portada[0]?.portada_imagen
      ? utils.buildImageUrl(portada[0].portada_imagen)
      : '/green-building.jpg';

  const organigramaUrl = descripcion.institucion_organigrama
    ? utils.buildImageUrl(descripcion.institucion_organigrama)
    : null;

  const socials = [
    {
      url: descripcion.institucion_facebook,
      label: 'Facebook',
      icon: Facebook,
    },
    {
      url: descripcion.institucion_twitter,
      label: isTelegramUrl(descripcion.institucion_twitter) ? 'Telegram' : 'Twitter / X',
      icon: isTelegramUrl(descripcion.institucion_twitter) ? Send : Twitter,
    },
    {
      url: descripcion.institucion_youtube,
      label: isTelegramUrl(descripcion.institucion_youtube) ? 'Telegram' : 'YouTube',
      icon: isTelegramUrl(descripcion.institucion_youtube) ? Send : Youtube,
    },
  ].filter((s) => s.url && s.url.trim().length > 0 && s.url !== '#');

  const accordions = [
    {
      id: 'mision' as const,
      title: 'Misión',
      content: descripcion.institucion_mision,
    },
    {
      id: 'vision' as const,
      title: 'Visión',
      content: descripcion.institucion_vision,
    },
    {
      id: 'objetivos' as const,
      title: 'Objetivos',
      content: descripcion.institucion_objetivos,
    },
    {
      id: 'sobre' as const,
      title: 'Sobre la Institución',
      content: descripcion.institucion_sobre_ins,
    },
  ].filter((a) => a.content && a.content.trim().length > 0);

  return (
    <div
      className="min-h-screen transition-colors duration-300"
      style={{ backgroundColor: 'var(--brand-surface)' }}
    >
      {/* 1. HERO DE DETALLE */}
      <section className="relative w-full min-h-[340px] sm:min-h-[400px] flex items-center justify-center overflow-hidden bg-stone-950">
        <img
          src={heroBgUrl}
          alt={descripcion.institucion_nombre}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        {/* Velo oscuro elegante teñido con colores dinámicos */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(135deg, color-mix(in srgb, ${primary} 38%, rgba(9,9,11,0.82)) 0%, color-mix(in srgb, ${secondary} 26%, rgba(9,9,11,0.78)) 100%)`,
          }}
        />
        <div className="absolute inset-0 bg-drafting-grid-dark opacity-30 pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-14 text-center flex flex-col items-center">
          {/* Logo protagonista centrado */}
          <div
            className="w-28 h-28 sm:w-36 sm:h-36 rounded-full p-1 mb-6 shadow-2xl"
            style={{
              background: `linear-gradient(135deg, ${primary}, ${secondary})`,
            }}
          >
            <div className="w-full h-full rounded-full bg-white/90 dark:bg-stone-950/85 backdrop-blur-md flex items-center justify-center overflow-hidden p-3">
              {logoUrl && !logoError ? (
                <img
                  src={logoUrl}
                  alt={descripcion.institucion_nombre}
                  className="w-full h-full object-contain"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <span className="text-2xl font-extrabold" style={{ color: primary }}>
                  {descripcion.institucion_iniciales}
                </span>
              )}
            </div>
          </div>

          <span
            className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest mb-3 text-white border border-white/25 backdrop-blur-md"
            style={{ backgroundColor: 'rgba(0,0,0,0.35)' }}
          >
            Área de Ciencias y Artes del Hábitat · UPEA
          </span>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight uppercase drop-shadow-md">
            {descripcion.institucion_nombre}
          </h1>

          <div
            className="mt-4 w-24 h-1 rounded-full"
            style={{ background: `linear-gradient(90deg, ${primary}, ${secondary})` }}
          />
        </div>
      </section>

      {/* 2. CUERPO EDITORIAL EN 2 COLUMNAS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* COLUMNA IZQUIERDA (65-70% -> 8 cols) */}
          <div className="lg:col-span-8 space-y-10">
            {/* Bloque Historia / Reseña */}
            <div
              className="rounded-2xl border p-6 sm:p-8 shadow-sm"
              style={{
                backgroundColor: 'var(--brand-surface-card)',
                borderColor: 'var(--brand-border)',
              }}
            >
              <h2
                className="text-2xl font-extrabold tracking-tight mb-4 flex items-center gap-3"
                style={{ color: 'var(--brand-ink)' }}
              >
                <span
                  className="w-2 h-7 rounded-full"
                  style={{ background: `linear-gradient(180deg, ${primary}, ${secondary})` }}
                />
                <span>Historia y Perfil Académico</span>
              </h2>

              {descripcion.institucion_historia ? (
                <div
                  className="content-html text-base leading-relaxed"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeHtml(descripcion.institucion_historia),
                  }}
                />
              ) : (
                <div
                  className="content-html text-base leading-relaxed"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeHtml(descripcion.institucion_sobre_ins || '<p>Información institucional disponible.</p>'),
                  }}
                />
              )}
            </div>

            {/* Acordeones Interactivos: Misión, Visión, Objetivos, Sobre la Institución */}
            {accordions.length > 0 && (
              <div className="space-y-3">
                {accordions.map((item) => {
                  const isOpen = openAccordion === item.id;
                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl border overflow-hidden shadow-sm transition-colors"
                      style={{
                        backgroundColor: 'var(--brand-surface-card)',
                        borderColor: isOpen ? primary : 'var(--brand-border)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenAccordion(isOpen ? null : item.id)}
                        aria-expanded={isOpen}
                        className="w-full px-6 py-4 flex items-center justify-between text-left font-bold text-base sm:text-lg transition-colors duration-200"
                        style={{
                          backgroundColor: isOpen ? primary : 'var(--brand-surface-card)',
                          color: isOpen ? onPrimary : 'var(--brand-ink)',
                        }}
                      >
                        <span>{item.title}</span>
                        <ChevronDown
                          className={`w-5 h-5 transition-transform duration-300 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div
                          className="px-6 py-5 border-t"
                          style={{ borderColor: 'var(--brand-border)' }}
                        >
                          <div
                            className="content-html text-sm sm:text-base leading-relaxed"
                            dangerouslySetInnerHTML={{
                              __html: sanitizeHtml(item.content),
                            }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Autoridades de la Carrera (si la API devuelve) */}
            {autoridad.length > 0 && (
              <div>
                <h3
                  className="text-2xl font-extrabold tracking-tight mb-6"
                  style={{ color: 'var(--brand-ink)' }}
                >
                  Autoridades
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {autoridad.map((aut, idx) => (
                    <div
                      key={aut.id_autoridad || idx}
                      className="rounded-xl border p-4 flex items-center gap-4 shadow-sm"
                      style={{
                        backgroundColor: 'var(--brand-surface-card)',
                        borderColor: 'var(--brand-border)',
                      }}
                    >
                      <div
                        className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border flex items-center justify-center"
                        style={{
                          borderColor: 'var(--brand-border)',
                          backgroundColor: 'var(--brand-primary-soft)',
                        }}
                      >
                        {aut.foto_autoridad ? (
                          <img
                            src={utils.buildImageUrl(aut.foto_autoridad)}
                            alt={aut.nombre_autoridad || 'Autoridad'}
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <User className="w-7 h-7" style={{ color: primary }} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm truncate" style={{ color: 'var(--brand-ink)' }}>
                          {aut.nombre_autoridad}
                        </p>
                        <p className="text-xs font-semibold mt-0.5 truncate" style={{ color: secondary }}>
                          {aut.cargo_autoridad}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Ubicación y Mapa Embebido */}
            {descripcion.institucion_api_google_map &&
              descripcion.institucion_api_google_map.startsWith('http') && (
                <div
                  className="rounded-2xl border p-6 shadow-sm"
                  style={{
                    backgroundColor: 'var(--brand-surface-card)',
                    borderColor: 'var(--brand-border)',
                  }}
                >
                  <h3
                    className="text-xl font-bold mb-4 flex items-center gap-2"
                    style={{ color: 'var(--brand-ink)' }}
                  >
                    <MapPin className="w-5 h-5" style={{ color: secondary }} />
                    <span>Ubicación</span>
                  </h3>
                  <div
                    className="rounded-xl overflow-hidden border h-72"
                    style={{ borderColor: 'var(--brand-border)' }}
                  >
                    <iframe
                      src={descripcion.institucion_api_google_map}
                      title={`Mapa de ${descripcion.institucion_nombre}`}
                      className="w-full h-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                </div>
              )}
          </div>

          {/* COLUMNA DERECHA (30-35% -> 4 cols, sticky) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div
              className="rounded-2xl border p-6 sm:p-7 shadow-sm space-y-6"
              style={{
                backgroundColor: 'var(--brand-surface-card)',
                borderColor: 'var(--brand-border)',
              }}
            >
              {/* Contacto */}
              <div>
                <h3
                  className="text-sm font-bold uppercase tracking-wider pb-3 mb-4 border-b"
                  style={{ color: 'var(--brand-ink)', borderColor: 'var(--brand-border)' }}
                >
                  Contacto
                </h3>

                <div className="space-y-3 text-sm">
                  {descripcion.institucion_direccion && (
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 shrink-0 mt-0.5" style={{ color: secondary }} />
                      <span style={{ color: 'var(--brand-muted)' }}>
                        {descripcion.institucion_direccion}
                      </span>
                    </div>
                  )}

                  {(descripcion.institucion_celular1 > 0 || descripcion.institucion_telefono1 > 0) && (
                    <div className="flex items-center gap-2.5">
                      <Phone className="w-4 h-4 shrink-0" style={{ color: primary }} />
                      <a
                        href={`tel:+591${descripcion.institucion_celular1 || descripcion.institucion_telefono1}`}
                        className="font-medium hover:underline"
                        style={{ color: 'var(--brand-ink)' }}
                      >
                        (+591) {descripcion.institucion_celular1 || descripcion.institucion_telefono1}
                      </a>
                    </div>
                  )}

                  {descripcion.institucion_correo1 && (
                    <div className="flex items-center gap-2.5">
                      <Mail className="w-4 h-4 shrink-0" style={{ color: secondary }} />
                      <a
                        href={`mailto:${descripcion.institucion_correo1}`}
                        className="font-medium hover:underline break-all"
                        style={{ color: 'var(--brand-ink)' }}
                      >
                        {descripcion.institucion_correo1}
                      </a>
                    </div>
                  )}

                  {descripcion.institucion_correo2 &&
                    descripcion.institucion_correo2 !== descripcion.institucion_correo1 && (
                      <div className="flex items-center gap-2.5">
                        <Mail className="w-4 h-4 shrink-0" style={{ color: primary }} />
                        <a
                          href={`mailto:${descripcion.institucion_correo2}`}
                          className="font-medium hover:underline break-all"
                          style={{ color: 'var(--brand-ink)' }}
                        >
                          {descripcion.institucion_correo2}
                        </a>
                      </div>
                    )}
                </div>
              </div>

              {/* Redes Sociales */}
              {socials.length > 0 && (
                <div>
                  <h4
                    className="text-sm font-bold uppercase tracking-wider pb-3 mb-4 border-b"
                    style={{ color: 'var(--brand-ink)', borderColor: 'var(--brand-border)' }}
                  >
                    Redes Sociales
                  </h4>
                  <div className="flex flex-wrap gap-2.5">
                    {socials.map((s, idx) => {
                      const Icon = s.icon;
                      return (
                        <a
                          key={idx}
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors hover:bg-[var(--brand-primary-soft)]"
                          style={{
                            borderColor: 'var(--brand-border)',
                            color: 'var(--brand-ink)',
                            backgroundColor: 'var(--brand-surface)',
                          }}
                        >
                          <Icon className="w-4 h-4" style={{ color: primary }} />
                          <span>{s.label}</span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Enlaces Externos y Organigrama */}
              {(linksExternos.length > 0 || organigramaUrl) && (
                <div>
                  <h4
                    className="text-sm font-bold uppercase tracking-wider pb-3 mb-4 border-b"
                    style={{ color: 'var(--brand-ink)', borderColor: 'var(--brand-border)' }}
                  >
                    Enlaces y Documentos
                  </h4>
                  <div className="space-y-2">
                    {linksExternos.map((lnk) => (
                      <a
                        key={lnk.id_link}
                        href={lnk.url_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors hover:bg-[var(--brand-primary-soft)]"
                        style={{
                          borderColor: 'var(--brand-border)',
                          color: 'var(--brand-ink)',
                          backgroundColor: 'var(--brand-surface)',
                        }}
                      >
                        <span className="truncate">{lnk.nombre}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0 ml-2" style={{ color: secondary }} />
                      </a>
                    ))}

                    {organigramaUrl && (
                      <a
                        href={organigramaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors hover:bg-[var(--brand-primary-soft)]"
                        style={{
                          borderColor: 'var(--brand-border)',
                          color: 'var(--brand-ink)',
                          backgroundColor: 'var(--brand-surface)',
                        }}
                      >
                        <span className="inline-flex items-center gap-2">
                          <FileText className="w-4 h-4" style={{ color: secondary }} />
                          <span>Organigrama Institucional</span>
                        </span>
                        <Download className="w-3.5 h-3.5 shrink-0" style={{ color: primary }} />
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Botón destacado ← Volver a Carreras */}
              <div className="pt-2">
                <Link
                  href="/carreras"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold shadow-sm transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
                  style={{
                    backgroundColor: 'var(--brand-primary)',
                    color: 'var(--brand-on-primary)',
                    boxShadow: '0 8px 20px -6px var(--brand-primary-glow)',
                  }}
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Volver a Carreras</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}

