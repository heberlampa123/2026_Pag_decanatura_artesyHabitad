'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Facebook,
  Twitter,
  Youtube,
  Phone,
  Mail,
  MapPin,
  ArrowUp,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { api, utils } from '@/lib/api';

const navLinks = [
  { name: 'Inicio', href: '/' },
  { name: 'Sobre Nosotros', href: '/nosotros' },
  { name: 'Carreras del Área', href: '/carreras' },
  { name: 'Convocatorias', href: '/convocatorias' },
  { name: 'Cursos y Seminarios', href: '/cursos' },
  { name: 'Publicaciones y Gacetas', href: '/publicaciones' },
  { name: 'Eventos Institucionales', href: '/eventos' },
  { name: 'Contacto', href: '/contacto' },
];

const upeaLinks = [
  { name: 'Portal Central UPEA', href: 'https://www.upea.bo/' },
  { name: 'Dirección U-TIC', href: 'https://utic.upea.bo/' },
  { name: 'Convocatorias UPEA', href: 'https://convocatorias.upea.bo/' },
  { name: 'Biblioteca Central', href: 'https://www.upea.bo/' },
];

export default function Footer() {
  const [institucion, setInstitucion] = useState<any>(null);

  useEffect(() => {
    let isMounted = true;
    const cargar = async () => {
      try {
        const data = await api.institution.getCurrentPrincipal();
        if (isMounted) {
          setInstitucion(data);
        }
      } catch (error) {
        console.error('Error cargando footer:', error);
      }
    };
    cargar();
    return () => {
      isMounted = false;
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!institucion) return null;

  const currentYear = new Date().getFullYear();

  return (
    <footer
      className="text-stone-300 border-t text-sm transition-colors duration-300"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--brand-primary) 16%, var(--brand-tertiary))',
        borderColor: 'color-mix(in srgb, var(--brand-secondary) 35%, rgba(255,255,255,0.1))',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Col 1: Institutional Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              {institucion.institucion_logo && (
                <div
                  className="w-12 h-12 rounded-lg border p-1 flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    borderColor: 'color-mix(in srgb, var(--brand-primary) 40%, rgba(255,255,255,0.15))',
                  }}
                >
                  <img
                    src={utils.buildImageUrl(institucion.institucion_logo)}
                    alt="Logo institucional"
                    className="w-10 h-10 object-contain"
                  />
                </div>
              )}
              <div>
                <span className="text-white font-extrabold text-base block tracking-tight">
                  {institucion.institucion_iniciales || 'UPEA'}
                </span>
                <span
                  className="text-xs uppercase tracking-wider font-semibold block"
                  style={{ color: 'var(--brand-secondary-light)' }}
                >
                  Universidad Pública de El Alto
                </span>
              </div>
            </div>

            <p className="text-stone-400 text-xs sm:text-sm leading-relaxed">
              {institucion.institucion_nombre ||
                'Formando profesionales de excelencia con visión científica, artística y compromiso con la sociedad.'}
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-2 pt-2">
              {institucion.institucion_facebook && (
                <a
                  href={institucion.institucion_facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-lg bg-stone-900 hover:bg-stone-800 hover:text-white text-stone-400 border border-stone-800 flex items-center justify-center transition-colors"
                  aria-label="Facebook institucional"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {institucion.institucion_youtube && (
                <a
                  href={institucion.institucion_youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-lg bg-stone-900 hover:bg-stone-800 hover:text-white text-stone-400 border border-stone-800 flex items-center justify-center transition-colors"
                  aria-label="YouTube institucional"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              )}
              {institucion.institucion_twitter && (
                <a
                  href={institucion.institucion_twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-lg bg-stone-900 hover:bg-stone-800 hover:text-white text-stone-400 border border-stone-800 flex items-center justify-center transition-colors"
                  aria-label="Twitter/X institucional"
                >
                  <Twitter className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="space-y-4">
            <h4 className="text-xs uppercase tracking-widest font-semibold text-stone-200">
              Estructura Institucional
            </h4>
            <ul className="space-y-2 text-sm">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="hover:text-stone-100 transition-colors block py-0.5"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Contact & Address */}
          <div className="space-y-4">
            <h4 className="text-xs uppercase tracking-widest font-semibold text-stone-200">
              Contacto y Ubicación
            </h4>
            <div className="space-y-3 text-xs sm:text-sm">
              {institucion.institucion_direccion && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
                  <span className="leading-snug">
                    {institucion.institucion_direccion}
                  </span>
                </div>
              )}

              {institucion.institucion_telefono1 && (
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-stone-500 shrink-0" />
                  <a
                    href={`tel:${institucion.institucion_telefono1}`}
                    className="hover:text-stone-100 transition-colors"
                  >
                    {String(institucion.institucion_telefono1)}
                  </a>
                </div>
              )}

              {institucion.institucion_correo1 && (
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-stone-500 shrink-0" />
                  <a
                    href={`mailto:${institucion.institucion_correo1}`}
                    className="hover:text-stone-100 transition-colors break-all"
                  >
                    {institucion.institucion_correo1}
                  </a>
                </div>
              )}

              <div className="flex items-start gap-2.5 pt-2 border-t border-stone-850">
                <Clock className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium text-stone-300 block">
                    Lunes a Viernes
                  </span>
                  <span className="text-stone-500 text-xs">
                    08:00 – 18:00 (Continuo)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Col 4: Official UPEA Links & Back to Top */}
          <div className="space-y-4">
            <h4 className="text-xs uppercase tracking-widest font-semibold text-stone-200">
              Portales Universitarios
            </h4>
            <ul className="space-y-2 text-sm">
              {upeaLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-stone-100 transition-colors inline-flex items-center gap-1.5 py-0.5"
                  >
                    {link.name}
                    <ExternalLink className="w-3 h-3 text-stone-600" />
                  </a>
                </li>
              ))}
            </ul>

            <div className="pt-4">
              <button
                onClick={scrollToTop}
                className="w-full py-2.5 px-4 rounded-lg font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
                style={{
                  backgroundColor: 'var(--brand-primary)',
                  color: 'var(--brand-on-primary)',
                  boxShadow: '0 6px 20px -6px var(--brand-primary-glow)',
                }}
              >
                <ArrowUp className="w-4 h-4" />
                Subir al inicio
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-14 pt-8 border-t border-stone-850 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p className="text-center sm:text-left">
            © {currentYear} Universidad Pública de El Alto —{' '}
            <span className="text-stone-300 font-medium">
              {institucion.institucion_nombre}
            </span>
            . Todos los derechos reservados.
          </p>

          <div className="flex items-center gap-2">
            <a
              href="https://utic.upea.bo/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 hover:text-stone-300 transition-colors"
            >
              <img
                src="/LOGOUTIC.png"
                alt="UTIC UPEA"
                className="w-6 h-6 rounded-full object-cover border border-stone-700"
              />
              <span>U-TIC UPEA</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
