'use client';

import { useEffect, useState } from 'react';
import {
  X,
  BookOpen,
  Target,
  Eye,
  Compass,
  MapPin,
  Phone,
  Mail,
  Facebook,
  Youtube,
  Twitter,
  Send,
  FileText,
  Download,
  Building2,
} from 'lucide-react';
import { CarreraEnriquecida, getContrastTextColor, utils } from '@/lib/api';
import { sanitizeHtml } from '@/lib/sanitize';

interface CarreraModalProps {
  carrera: CarreraEnriquecida | null;
  onClose: () => void;
}

type ModalTab = 'resumen' | 'identidad' | 'contacto';

export function isTelegramUrl(url?: string): boolean {
  if (!url) return false;
  return /t\.me|telegram\.me/i.test(url);
}

export default function CarreraModal({ carrera, onClose }: CarreraModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>('resumen');
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    setActiveTab('resumen');
    setLogoError(false);
  }, [carrera?.institucion_id]);

  useEffect(() => {
    if (!carrera) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [carrera, onClose]);

  if (!carrera) return null;

  const primary = carrera.colorinstitucion?.color_primario || 'var(--brand-primary)';
  const secondary = carrera.colorinstitucion?.color_secundario || 'var(--brand-secondary)';
  const onPrimary = carrera.colorinstitucion?.color_primario
    ? getContrastTextColor(carrera.colorinstitucion.color_primario)
    : 'var(--brand-on-primary)';

  const organigramaUrl = carrera.institucion_organigrama
    ? utils.buildImageUrl(carrera.institucion_organigrama)
    : null;

  const socialChannels = [
    {
      url: carrera.institucion_facebook,
      label: 'Facebook',
      icon: Facebook,
    },
    {
      url: carrera.institucion_youtube,
      label: isTelegramUrl(carrera.institucion_youtube) ? 'Telegram' : 'YouTube',
      icon: isTelegramUrl(carrera.institucion_youtube) ? Send : Youtube,
    },
    {
      url: carrera.institucion_twitter,
      label: isTelegramUrl(carrera.institucion_twitter) ? 'Telegram' : 'Twitter / X',
      icon: isTelegramUrl(carrera.institucion_twitter) ? Send : Twitter,
    },
  ].filter((item) => item.url && item.url.trim().length > 0 && item.url !== '#');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/75 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="carrera-modal-title"
    >
      <div
        className="relative w-full max-w-4xl rounded-2xl border shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transition-colors duration-300"
        style={{
          backgroundColor: 'var(--brand-surface)',
          borderColor: 'var(--brand-border)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera del Modal con degradado institucional de la carrera */}
        <div
          className="px-6 py-5 border-b flex items-center justify-between gap-4"
          style={{
            background: `linear-gradient(135deg, color-mix(in srgb, ${primary} 16%, var(--brand-surface-card)) 0%, color-mix(in srgb, ${secondary} 10%, var(--brand-surface-card)) 100%)`,
            borderColor: 'var(--brand-border)',
          }}
        >
          <div className="flex items-center gap-4 min-w-0">
            <div
              className="w-14 h-14 rounded-xl border flex items-center justify-center overflow-hidden shrink-0 bg-white dark:bg-white/10 shadow-sm"
              style={{ borderColor: 'var(--brand-border)' }}
            >
              {carrera.logoUrl && !logoError ? (
                <img
                  src={carrera.logoUrl}
                  alt={carrera.carrera}
                  className="w-full h-full object-contain p-1.5"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <span
                  className="text-base font-extrabold"
                  style={{ color: primary }}
                >
                  {carrera.institucion_iniciales}
                </span>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span
                  className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
                  style={{ backgroundColor: primary, color: onPrimary }}
                >
                  {carrera.institucion_iniciales}
                </span>
                <span
                  className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border"
                  style={{
                    borderColor: 'var(--brand-border)',
                    color: 'var(--brand-muted)',
                    backgroundColor: 'var(--brand-surface)',
                  }}
                >
                  {carrera.tipo_gestion}
                </span>
                <span
                  className="text-[11px] font-medium"
                  style={{ color: 'var(--brand-muted)' }}
                >
                  · {carrera.sede}
                </span>
              </div>
              <h3
                id="carrera-modal-title"
                className="text-xl sm:text-2xl font-extrabold tracking-tight truncate"
                style={{ color: 'var(--brand-ink)' }}
              >
                {carrera.carrera}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ficha"
            className="p-2 rounded-lg border transition-colors hover:bg-[var(--brand-primary-soft)] shrink-0"
            style={{
              borderColor: 'var(--brand-border)',
              color: 'var(--brand-ink)',
            }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pestañas internas */}
        <div
          className="px-6 pt-3 border-b flex items-center gap-2 overflow-x-auto"
          style={{
            backgroundColor: 'var(--brand-surface-card)',
            borderColor: 'var(--brand-border)',
          }}
        >
          {[
            { id: 'resumen' as ModalTab, label: 'Resumen y Perfil', icon: BookOpen },
            { id: 'identidad' as ModalTab, label: 'Misión, Visión y Objetivos', icon: Target },
            { id: 'contacto' as ModalTab, label: 'Contacto, Enlaces y Ubicación', icon: MapPin },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap"
                style={{
                  borderColor: isActive ? primary : 'transparent',
                  color: isActive ? primary : 'var(--brand-muted)',
                }}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Cuerpo scrollable */}
        <div className="p-6 sm:p-8 overflow-y-auto flex-1 space-y-6">
          {activeTab === 'resumen' && (
            <div className="space-y-6">
              <div
                className="rounded-xl border p-6"
                style={{
                  backgroundColor: 'var(--brand-surface-card)',
                  borderColor: 'var(--brand-border)',
                }}
              >
                <h4
                  className="text-sm font-bold uppercase tracking-wider mb-3 flex items-center gap-2"
                  style={{ color: primary }}
                >
                  <Building2 className="w-4 h-4" />
                  <span>Sobre la Carrera y Ámbito Profesional</span>
                </h4>
                {carrera.institucion_sobre_ins ? (
                  <div
                    className="content-html text-sm sm:text-base leading-relaxed dark:text-stone-300"
                    dangerouslySetInnerHTML={{
                      __html: sanitizeHtml(carrera.institucion_sobre_ins),
                    }}
                  />
                ) : (
                  <p className="text-sm" style={{ color: 'var(--brand-muted)' }}>
                    {carrera.sobreInsResumen || 'Información académica disponible en coordinación de carrera.'}
                  </p>
                )}
              </div>

              {carrera.institucion_historia && (
                <div
                  className="rounded-xl border p-6"
                  style={{
                    backgroundColor: 'var(--brand-surface-card)',
                    borderColor: 'var(--brand-border)',
                  }}
                >
                  <h4
                    className="text-sm font-bold uppercase tracking-wider mb-3 flex items-center gap-2"
                    style={{ color: secondary }}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Perfil Profesional y Reseña</span>
                  </h4>
                  <div
                    className="content-html text-sm sm:text-base leading-relaxed dark:text-stone-300"
                    dangerouslySetInnerHTML={{
                      __html: sanitizeHtml(carrera.institucion_historia),
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {activeTab === 'identidad' && (
            <div className="grid grid-cols-1 gap-5">
              <div
                className="rounded-xl border p-6"
                style={{
                  backgroundColor: 'var(--brand-surface-card)',
                  borderColor: 'var(--brand-border)',
                }}
              >
                <div className="flex items-center gap-2.5 mb-3">
                  <Target className="w-5 h-5" style={{ color: primary }} />
                  <h4 className="text-base font-bold" style={{ color: 'var(--brand-ink)' }}>
                    Misión
                  </h4>
                </div>
                <div
                  className="content-html text-sm sm:text-base leading-relaxed dark:text-stone-300"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeHtml(
                      carrera.institucion_mision || '<p>Misión institucional en actualización.</p>'
                    ),
                  }}
                />
              </div>

              <div
                className="rounded-xl border p-6"
                style={{
                  backgroundColor: 'var(--brand-surface-card)',
                  borderColor: 'var(--brand-border)',
                }}
              >
                <div className="flex items-center gap-2.5 mb-3">
                  <Eye className="w-5 h-5" style={{ color: secondary }} />
                  <h4 className="text-base font-bold" style={{ color: 'var(--brand-ink)' }}>
                    Visión
                  </h4>
                </div>
                <div
                  className="content-html text-sm sm:text-base leading-relaxed dark:text-stone-300"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeHtml(
                      carrera.institucion_vision || '<p>Visión institucional en actualización.</p>'
                    ),
                  }}
                />
              </div>

              <div
                className="rounded-xl border p-6"
                style={{
                  backgroundColor: 'var(--brand-surface-card)',
                  borderColor: 'var(--brand-border)',
                }}
              >
                <div className="flex items-center gap-2.5 mb-3">
                  <Compass className="w-5 h-5" style={{ color: primary }} />
                  <h4 className="text-base font-bold" style={{ color: 'var(--brand-ink)' }}>
                    Objetivos Académicos
                  </h4>
                </div>
                <div
                  className="content-html text-sm sm:text-base leading-relaxed dark:text-stone-300"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeHtml(
                      carrera.institucion_objetivos || '<p>Objetivos académicos en actualización.</p>'
                    ),
                  }}
                />
              </div>
            </div>
          )}

          {activeTab === 'contacto' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  className="rounded-xl border p-4 flex items-start gap-3"
                  style={{
                    backgroundColor: 'var(--brand-surface-card)',
                    borderColor: 'var(--brand-border)',
                  }}
                >
                  <MapPin className="w-5 h-5 shrink-0 mt-0.5" style={{ color: primary }} />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--brand-muted)' }}>
                      Dirección y Sede
                    </p>
                    <p className="text-sm font-medium mt-1" style={{ color: 'var(--brand-ink)' }}>
                      {carrera.direccion || `Sede ${carrera.sede}, El Alto`}
                    </p>
                  </div>
                </div>

                <div
                  className="rounded-xl border p-4 flex items-start gap-3"
                  style={{
                    backgroundColor: 'var(--brand-surface-card)',
                    borderColor: 'var(--brand-border)',
                  }}
                >
                  <Phone className="w-5 h-5 shrink-0 mt-0.5" style={{ color: secondary }} />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--brand-muted)' }}>
                      Teléfono / Celular
                    </p>
                    <p className="text-sm font-medium mt-1" style={{ color: 'var(--brand-ink)' }}>
                      {carrera.telefono || 'No registrado'}
                    </p>
                  </div>
                </div>

                {(carrera.institucion_correo1 || carrera.institucion_correo2) && (
                  <div
                    className="rounded-xl border p-4 flex items-start gap-3 sm:col-span-2"
                    style={{
                      backgroundColor: 'var(--brand-surface-card)',
                      borderColor: 'var(--brand-border)',
                    }}
                  >
                    <Mail className="w-5 h-5 shrink-0 mt-0.5" style={{ color: primary }} />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--brand-muted)' }}>
                        Correo Electrónico Oficial
                      </p>
                      <div className="flex flex-wrap gap-3 mt-1">
                        {carrera.institucion_correo1 && (
                          <a
                            href={`mailto:${carrera.institucion_correo1}`}
                            className="text-sm font-semibold underline underline-offset-2"
                            style={{ color: primary }}
                          >
                            {carrera.institucion_correo1}
                          </a>
                        )}
                        {carrera.institucion_correo2 &&
                          carrera.institucion_correo2 !== carrera.institucion_correo1 && (
                            <a
                              href={`mailto:${carrera.institucion_correo2}`}
                              className="text-sm font-semibold underline underline-offset-2"
                              style={{ color: secondary }}
                            >
                              {carrera.institucion_correo2}
                            </a>
                          )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Canales digitales y Organigrama */}
              <div className="flex flex-wrap items-center gap-3">
                {socialChannels.map((ch, idx) => {
                  const Icon = ch.icon;
                  return (
                    <a
                      key={idx}
                      href={ch.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-semibold transition-colors hover:bg-[var(--brand-primary-soft)]"
                      style={{
                        borderColor: 'var(--brand-border)',
                        color: 'var(--brand-ink)',
                        backgroundColor: 'var(--brand-surface-card)',
                      }}
                    >
                      <Icon className="w-4 h-4" style={{ color: primary }} />
                      <span>{ch.label}</span>
                    </a>
                  );
                })}

                {organigramaUrl && (
                  <a
                    href={organigramaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold shadow-sm transition-all hover:brightness-110"
                    style={{ backgroundColor: primary, color: onPrimary }}
                  >
                    <FileText className="w-4 h-4" />
                    <span>Descargar Organigrama</span>
                    <Download className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {/* Mapa embebido si viene URL */}
              {carrera.institucion_api_google_map &&
                carrera.institucion_api_google_map.startsWith('http') && (
                  <div
                    className="rounded-xl overflow-hidden border h-64"
                    style={{ borderColor: 'var(--brand-border)' }}
                  >
                    <iframe
                      src={carrera.institucion_api_google_map}
                      title={`Mapa de ${carrera.carrera}`}
                      className="w-full h-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                )}
            </div>
          )}
        </div>

        {/* Pie del Modal */}
        <div
          className="px-6 py-3.5 border-t flex items-center justify-between text-xs"
          style={{
            backgroundColor: 'var(--brand-surface-card)',
            borderColor: 'var(--brand-border)',
            color: 'var(--brand-muted)',
          }}
        >
          <span>Área de Ciencias y Artes del Hábitat · UPEA</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-md font-semibold border transition-colors hover:bg-[var(--brand-primary-soft)]"
            style={{
              borderColor: 'var(--brand-border)',
              color: 'var(--brand-ink)',
            }}
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

