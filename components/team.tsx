'use client';

import { useState, useEffect } from 'react';
import { Facebook, Twitter, Phone, Loader2, User } from 'lucide-react';
import { api, Autoridad, utils } from '@/lib/api';

export default function Team() {
  const [autoridades, setAutoridades] = useState<Autoridad[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const cargar = async () => {
      try {
        const contentData = await api.content.getAll();
        if (isMounted) {
          setAutoridades(contentData.autoridad || []);
        }
      } catch (error) {
        console.error('Error cargando autoridades:', error);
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
      <section
        className="py-20 border-b transition-colors duration-300"
        style={{
          backgroundColor: 'var(--brand-surface)',
          borderColor: 'var(--brand-border)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div
            className="inline-flex items-center gap-3 px-5 py-3 rounded-lg border shadow-sm"
            style={{
              backgroundColor: 'var(--brand-surface-card)',
              borderColor: 'var(--brand-border)',
              color: 'var(--brand-ink)',
            }}
          >
            <Loader2 className="w-5 h-5 animate-spin" style={{ color: 'var(--brand-primary)' }} />
            <span className="text-sm font-medium">
              Cargando autoridades institucionales...
            </span>
          </div>
        </div>
      </section>
    );
  }

  if (autoridades.length === 0) return null;

  return (
    <section
      id="team"
      className="py-20 sm:py-28 border-b transition-colors duration-300"
      style={{
        backgroundColor: 'var(--brand-surface)',
        borderColor: 'var(--brand-border)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-14 sm:mb-16">
          <span
            className="text-xs uppercase tracking-widest font-bold block mb-2"
            style={{ color: 'var(--brand-secondary-light)' }}
          >
            Gestión y Liderazgo Académico
          </span>
          <h2
            className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight"
            style={{ color: 'var(--brand-ink)' }}
          >
            Cuerpo de Autoridades
          </h2>
          <p
            className="mt-4 text-base sm:text-lg leading-relaxed"
            style={{ color: 'var(--brand-muted)' }}
          >
            Dirección institucional y académica comprometida con la excelencia pedagógica,
            la investigación formativa y la proyección universitaria en beneficio de la comunidad.
          </p>
        </div>

        {/* Authorities Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {autoridades.map((aut, idx) => (
            <AuthorityCard key={aut.id_autoridad || idx} autoridad={aut} />
          ))}
        </div>
      </div>
    </section>
  );
}

function AuthorityCard({ autoridad }: { autoridad: Autoridad }) {
  const [imgError, setImgError] = useState(false);

  const initials = autoridad.nombre_autoridad
    ? autoridad.nombre_autoridad
        .split(' ')
        .filter((n) => n.length > 0)
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'AU';

  const imageUrl = !imgError && autoridad.foto_autoridad
    ? utils.buildImageUrl(autoridad.foto_autoridad)
    : null;

  return (
    <article
      className="group rounded-2xl border overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col hover:-translate-y-1"
      style={{
        backgroundColor: 'var(--brand-surface-card)',
        borderColor: 'var(--brand-border)',
      }}
    >
      {/* Portrait container */}
      <div
        className="relative aspect-[4/5] overflow-hidden border-b"
        style={{
          backgroundColor: 'var(--brand-primary-soft)',
          borderColor: 'var(--brand-border)',
        }}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={autoridad.nombre_autoridad || 'Autoridad institucional'}
            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
            <User className="w-16 h-16 stroke-1 mb-2" style={{ color: 'var(--brand-primary-light)' }} />
            <span
              className="text-2xl font-bold tracking-wider"
              style={{ color: 'var(--brand-primary-light)' }}
            >
              {initials}
            </span>
          </div>
        )}

        {/* Cargo Badge Over Portrait */}
        {autoridad.cargo_autoridad && (
          <div className="absolute bottom-3 left-3 right-3">
            <span
              className="inline-block px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded-md backdrop-blur-md shadow-md max-w-full truncate"
              style={{
                background: 'linear-gradient(135deg, var(--brand-primary), var(--brand-secondary))',
                color: 'var(--brand-on-primary)',
              }}
            >
              {autoridad.cargo_autoridad}
            </span>
          </div>
        )}
      </div>

      {/* Authority Details */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <h3
            className="text-xl font-bold leading-snug"
            style={{ color: 'var(--brand-ink)' }}
          >
            {autoridad.nombre_autoridad || 'Autoridad Institucional'}
          </h3>
          <p
            className="text-xs uppercase tracking-wider font-semibold mt-1"
            style={{ color: 'var(--brand-muted)' }}
          >
            Universidad Pública de El Alto
          </p>
        </div>

        {/* Social and Communication Channels */}
        {(autoridad.facebook_autoridad ||
          autoridad.twiter_autoridad ||
          autoridad.celular_autoridad) && (
          <div
            className="pt-5 mt-5 border-t flex items-center gap-2"
            style={{ borderColor: 'var(--brand-border)' }}
          >
            {autoridad.facebook_autoridad && (
              <a
                href={autoridad.facebook_autoridad}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg border flex items-center justify-center transition-colors duration-200 hover:bg-[var(--brand-primary)] hover:text-[var(--brand-on-primary)] hover:border-[var(--brand-primary)]"
                style={{
                  backgroundColor: 'var(--brand-surface)',
                  borderColor: 'var(--brand-border)',
                  color: 'var(--brand-primary-light)',
                }}
                aria-label={`Facebook de ${autoridad.nombre_autoridad}`}
              >
                <Facebook className="w-4 h-4" />
              </a>
            )}

            {autoridad.twiter_autoridad && (
              <a
                href={autoridad.twiter_autoridad}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg border flex items-center justify-center transition-colors duration-200 hover:bg-[var(--brand-primary)] hover:text-[var(--brand-on-primary)] hover:border-[var(--brand-primary)]"
                style={{
                  backgroundColor: 'var(--brand-surface)',
                  borderColor: 'var(--brand-border)',
                  color: 'var(--brand-primary-light)',
                }}
                aria-label={`Twitter/X de ${autoridad.nombre_autoridad}`}
              >
                <Twitter className="w-4 h-4" />
              </a>
            )}

            {autoridad.celular_autoridad && (
              <a
                href={`tel:${autoridad.celular_autoridad}`}
                className="w-9 h-9 rounded-lg border flex items-center justify-center transition-colors duration-200 hover:bg-[var(--brand-primary)] hover:text-[var(--brand-on-primary)] hover:border-[var(--brand-primary)]"
                style={{
                  backgroundColor: 'var(--brand-surface)',
                  borderColor: 'var(--brand-border)',
                  color: 'var(--brand-secondary-light)',
                }}
                aria-label={`Teléfono de ${autoridad.nombre_autoridad}`}
              >
                <Phone className="w-4 h-4" />
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
