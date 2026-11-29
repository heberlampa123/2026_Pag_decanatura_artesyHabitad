'use client';

import { useState, useEffect } from 'react';
import { X, Calendar, Clock, MapPin, ArrowRight, BookOpen } from 'lucide-react';
import { api, OfertaAcademica } from '@/lib/api';

export default function Gallery() {
  const [ofertas, setOfertas] = useState<OfertaAcademica[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOferta, setSelectedOferta] = useState<OfertaAcademica | null>(null);

  useEffect(() => {
    let isMounted = true;
    const cargarDatos = async () => {
      try {
        const data = await api.events.getOfertasAcademicas();
        if (isMounted) {
          const activas = data.filter((o: OfertaAcademica) => o.ofertas_estado === 1);
          setOfertas(activas);
        }
      } catch (error) {
        console.error('Error cargando ofertas académicas:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    cargarDatos();
    return () => {
      isMounted = false;
    };
  }, []);

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Por definir';
    try {
      return new Date(dateString).toLocaleDateString('es-BO', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <section
        className="py-20 border-b transition-colors duration-300"
        style={{
          backgroundColor: 'var(--brand-surface)',
          borderColor: 'var(--brand-border)',
          color: 'var(--brand-muted)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm">
          Cargando convocatorias y programas del Área...
        </div>
      </section>
    );
  }

  return (
    <section
      id="projects"
      className="py-20 sm:py-28 border-b transition-colors duration-300"
      style={{
        backgroundColor: 'var(--brand-surface)',
        borderColor: 'var(--brand-border)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-14 sm:mb-16">
          <span
            className="text-xs uppercase tracking-widest font-bold block mb-2"
            style={{ color: 'var(--brand-secondary-light)' }}
          >
            Programas y Formación Continua
          </span>
          <h2
            className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight"
            style={{ color: 'var(--brand-ink)' }}
          >
            Programas y Actividades del Área
          </h2>
          <p
            className="mt-3 text-base sm:text-lg leading-relaxed"
            style={{ color: 'var(--brand-muted)' }}
          >
            Cursos de actualización, programas de especialización y convocatorias académicas promovidas por el Área de Ciencias y Artes del Hábitat.
          </p>
        </div>

        {/* Content */}
        {ofertas.length === 0 ? (
          <div
            className="rounded-2xl border p-12 text-center max-w-2xl mx-auto shadow-sm"
            style={{
              backgroundColor: 'var(--brand-surface-card)',
              borderColor: 'var(--brand-border)',
            }}
          >
            <BookOpen className="w-12 h-12 mx-auto mb-4 stroke-1" style={{ color: 'var(--brand-primary-light)' }} />
            <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--brand-ink)' }}>
              No hay programas registrados en este momento
            </h3>
            <p className="text-sm" style={{ color: 'var(--brand-muted)' }}>
              Las nuevas convocatorias de capacitación y actividades académicas del Área se publicarán en este espacio de manera oportuna.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {ofertas.map((oferta) => (
              <article
                key={oferta.ofertas_id}
                onClick={() => setSelectedOferta(oferta)}
                className="group cursor-pointer bg-white rounded-xl border border-stone-200 overflow-hidden shadow-sm hover:border-stone-400 hover:shadow-md transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Thumbnail */}
                  <div className="relative aspect-[16/10] bg-stone-100 overflow-hidden border-b border-stone-200">
                    {oferta.ofertas_imagen ? (
                      <img
                        src={oferta.ofertas_imagen}
                        alt={oferta.ofertas_titulo}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-stone-300">
                        <BookOpen className="w-12 h-12" />
                      </div>
                    )}
                    <span className="absolute top-3 left-3 px-2.5 py-1 text-xs font-semibold bg-stone-900/90 text-white rounded backdrop-blur-sm shadow-sm">
                      Oferta Académica
                    </span>
                  </div>

                  {/* Body */}
                  <div className="p-6">
                    <h3 className="text-lg font-bold text-stone-900 group-hover:text-stone-700 transition-colors line-clamp-2 leading-snug mb-2">
                      {oferta.ofertas_titulo}
                    </h3>
                    {oferta.ofertas_descripcion && (
                      <p className="text-stone-600 text-sm line-clamp-2 leading-relaxed mb-4">
                        {oferta.ofertas_descripcion}
                      </p>
                    )}

                    {/* Dates */}
                    <div className="space-y-1.5 pt-3 border-t border-stone-100 text-xs text-stone-500">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-stone-400" />
                        <span>
                          <strong className="text-stone-700">Inicio:</strong>{' '}
                          {formatDate(oferta.ofertas_inscripciones_ini)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-stone-400" />
                        <span>
                          <strong className="text-stone-700">Límite:</strong>{' '}
                          {formatDate(oferta.ofertas_inscripciones_fin)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-900 group-hover:underline">
                    Ver detalles del programa
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Modal Dialog */}
        {selectedOferta && (
          <div
            className="fixed inset-0 bg-stone-950/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
            onClick={() => setSelectedOferta(null)}
          >
            <div
              className="relative max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-xl bg-white border border-stone-300 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedOferta(null)}
                className="absolute top-4 right-4 z-20 p-2 rounded-lg bg-stone-900/80 text-white hover:bg-stone-900 transition-colors"
                aria-label="Cerrar modal"
              >
                <X className="w-5 h-5" />
              </button>

              {selectedOferta.ofertas_imagen && (
                <div className="relative aspect-video bg-stone-100 border-b border-stone-200">
                  <img
                    src={selectedOferta.ofertas_imagen}
                    alt={selectedOferta.ofertas_titulo}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-6 sm:p-8 space-y-6">
                <div>
                  <span className="text-xs uppercase tracking-wider font-semibold text-stone-500 block mb-1">
                    Convocatoria Académica
                  </span>
                  <h3 className="text-2xl font-bold text-stone-900 leading-tight">
                    {selectedOferta.ofertas_titulo}
                  </h3>
                </div>

                {selectedOferta.ofertas_descripcion && (
                  <div className="text-stone-700 text-sm sm:text-base leading-relaxed">
                    {selectedOferta.ofertas_descripcion}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-stone-50 p-4 rounded-lg border border-stone-200">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 block mb-1">
                      Periodo de Inscripción
                    </span>
                    <p className="text-sm text-stone-800 font-medium">
                      Desde: {formatDate(selectedOferta.ofertas_inscripciones_ini)}
                    </p>
                    <p className="text-sm text-stone-800 font-medium">
                      Hasta: {formatDate(selectedOferta.ofertas_inscripciones_fin)}
                    </p>
                  </div>

                  {selectedOferta.ofertas_fecha_examen && (
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 block mb-1">
                        Fecha de Evaluación
                      </span>
                      <p className="text-sm text-stone-800 font-medium">
                        {formatDate(selectedOferta.ofertas_fecha_examen)}
                      </p>
                    </div>
                  )}
                </div>

                {selectedOferta.ofertas_referencia && (
                  <div className="flex items-center gap-2 text-stone-600 text-sm">
                    <MapPin className="w-4 h-4 text-stone-400 shrink-0" />
                    <span>{selectedOferta.ofertas_referencia}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
