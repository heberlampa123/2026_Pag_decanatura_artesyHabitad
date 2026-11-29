'use client';

import { useState, useEffect } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Facebook,
  Youtube,
  Twitter,
  Navigation,
  Loader2,
} from 'lucide-react';
import { api } from '@/lib/api';
import { extractSafeGoogleMapSrc } from '@/lib/utils';
import PageHero from '@/components/page-hero';

export default function ContactoPage() {
  const [institucion, setInstitucion] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const cargar = async () => {
      try {
        const instData = await api.institution.getCurrentPrincipal();
        if (isMounted) {
          setInstitucion(instData);
        }
      } catch (error) {
        console.error('Error cargando contacto:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    cargar();
    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center bg-stone-50">
        <div className="inline-flex items-center gap-3 px-5 py-3 rounded-lg border border-stone-200 bg-white shadow-sm">
          <Loader2 className="w-5 h-5 text-stone-600 animate-spin" />
          <span className="text-stone-700 text-sm font-medium">
            Cargando información de contacto...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <PageHero
        title="Canales de Contacto y Ubicación"
        breadcrumb="Contacto"
        colors={{ primario: '#1c1917', secundario: '#44403c', terciario: '#78716c' }}
      />

      <section className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Contact Details (7 cols) */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <span className="text-xs uppercase tracking-widest font-semibold text-stone-500 block mb-1">
                  Atención Institucional
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
                  Información y Canales Oficiales
                </h2>
                <p className="mt-2 text-stone-600 text-sm sm:text-base leading-relaxed">
                  Para consultas académicas, trámites administrativos e información general, comunícate a través de nuestras vías oficiales.
                </p>
              </div>

              {/* Main Address */}
              {institucion?.institucion_direccion && (
                <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-800 shrink-0 mt-0.5">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs uppercase tracking-wider font-semibold text-stone-500 block mb-1">
                        Sede Académica
                      </span>
                      <p className="text-base sm:text-lg font-bold text-stone-900 leading-snug">
                        {institucion.institucion_direccion}
                      </p>
                      <p className="text-xs text-stone-500 mt-1">
                        El Alto, La Paz - Estado Plurinacional de Bolivia
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Phones Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {institucion?.institucion_telefono1 && (
                  <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-lg bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-800 shrink-0">
                        <Phone className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-xs uppercase tracking-wider font-semibold text-stone-500 block mb-1">
                          Línea Telefónica
                        </span>
                        <a
                          href={`tel:${institucion.institucion_telefono1}`}
                          className="text-base font-bold text-stone-900 hover:text-stone-700 transition-colors block"
                        >
                          {String(institucion.institucion_telefono1)}
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {institucion?.institucion_celular1 && (
                  <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-lg bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-800 shrink-0">
                        <Phone className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-xs uppercase tracking-wider font-semibold text-stone-500 block mb-1">
                          Celular / WhatsApp
                        </span>
                        <a
                          href={`tel:${institucion.institucion_celular1}`}
                          className="text-base font-bold text-stone-900 hover:text-stone-700 transition-colors block"
                        >
                          {String(institucion.institucion_celular1)}
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Emails Grid */}
              {(institucion?.institucion_correo1 || institucion?.institucion_correo2) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {institucion.institucion_correo1 && (
                    <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-lg bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-800 shrink-0">
                          <Mail className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs uppercase tracking-wider font-semibold text-stone-500 block mb-1">
                            Correo Principal
                          </span>
                          <a
                            href={`mailto:${institucion.institucion_correo1}`}
                            className="text-sm font-bold text-stone-900 hover:text-stone-700 transition-colors truncate block"
                            title={institucion.institucion_correo1}
                          >
                            {institucion.institucion_correo1}
                          </a>
                        </div>
                      </div>
                    </div>
                  )}

                  {institucion.institucion_correo2 && (
                    <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-lg bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-800 shrink-0">
                          <Mail className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs uppercase tracking-wider font-semibold text-stone-500 block mb-1">
                            Correo Secundario
                          </span>
                          <a
                            href={`mailto:${institucion.institucion_correo2}`}
                            className="text-sm font-bold text-stone-900 hover:text-stone-700 transition-colors truncate block"
                            title={institucion.institucion_correo2}
                          >
                            {institucion.institucion_correo2}
                          </a>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Attention Hours and Social Media */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-800 shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wider font-semibold text-stone-500 block mb-1">
                      Horario de Atención
                    </span>
                    <p className="text-sm font-bold text-stone-900">
                      Lunes a Viernes
                    </p>
                    <p className="text-xs text-stone-500">
                      08:00 – 18:00 (Continuo)
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm flex flex-col justify-between">
                  <span className="text-xs uppercase tracking-wider font-semibold text-stone-500 block mb-2">
                    Redes Sociales Oficiales
                  </span>
                  <div className="flex items-center gap-2">
                    {institucion?.institucion_facebook && (
                      <a
                        href={institucion.institucion_facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-9 h-9 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 flex items-center justify-center transition-colors"
                        aria-label="Facebook institucional"
                      >
                        <Facebook className="w-4 h-4" />
                      </a>
                    )}
                    {institucion?.institucion_youtube && (
                      <a
                        href={institucion.institucion_youtube}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-9 h-9 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 flex items-center justify-center transition-colors"
                        aria-label="YouTube institucional"
                      >
                        <Youtube className="w-4 h-4" />
                      </a>
                    )}
                    {institucion?.institucion_twitter && (
                      <a
                        href={institucion.institucion_twitter}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-9 h-9 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 flex items-center justify-center transition-colors"
                        aria-label="Twitter institucional"
                      >
                        <Twitter className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Map Column (6 cols) */}
            <div className="lg:col-span-6 space-y-4">
              <div>
                <span className="text-xs uppercase tracking-widest font-semibold text-stone-500 block mb-1">
                  Geolocalización
                </span>
                <h3 className="text-2xl font-bold text-stone-900 tracking-tight">
                  Ubicación en el Campus
                </h3>
              </div>

              <div className="rounded-xl overflow-hidden border border-stone-200 bg-white shadow-sm h-[420px] relative">
                {extractSafeGoogleMapSrc(institucion?.institucion_api_google_map) ? (
                  <iframe
                    src={extractSafeGoogleMapSrc(institucion.institucion_api_google_map)!}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Mapa de ubicación institucional"
                  />
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 text-stone-400">
                    <MapPin className="w-12 h-12 stroke-1 mb-2 text-stone-300" />
                    <p className="text-stone-700 font-bold text-base mb-1">
                      Mapa no disponible
                    </p>
                    <p className="text-stone-500 text-xs max-w-sm">
                      {institucion?.institucion_direccion ||
                        'Universidad Pública de El Alto, Villa Esperanza.'}
                    </p>
                  </div>
                )}
              </div>

              {institucion?.institucion_direccion && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    institucion.institucion_direccion
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-medium text-sm transition-colors shadow-sm"
                >
                  <Navigation className="w-4 h-4" />
                  Abrir ubicación en Google Maps
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
