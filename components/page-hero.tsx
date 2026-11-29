'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { api, utils } from '@/lib/api';

interface PageHeroProps {
  title: string;
  breadcrumb: string;
  colors: {
    primario: string;
    secundario: string;
    terciario: string;
  };
}

export default function PageHero({ title, breadcrumb }: PageHeroProps) {
  const [portadas, setPortadas] = useState<string[]>([]);
  const [activePortada, setActivePortada] = useState(0);

  const buildPortadaUrl = (imagen: string) => {
    if (!imagen) return '';
    if (imagen.startsWith('http://') || imagen.startsWith('https://')) {
      return imagen;
    }
    return utils.buildImageUrl(imagen);
  };

  useEffect(() => {
    let isMounted = true;
    const cargarPortadas = async () => {
      try {
        const contentData = await api.content.getAll();
        if (isMounted && contentData.portada && contentData.portada.length > 0) {
          const lista = contentData.portada
            .map((item: any) => buildPortadaUrl(item.portada_imagen))
            .filter(Boolean);
          setPortadas(lista);
        }
      } catch (error) {
        console.error('Error cargando portadas:', error);
      }
    };

    cargarPortadas();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (portadas.length <= 1) return;
    const interval = setInterval(() => {
      setActivePortada((prev) => (prev + 1) % portadas.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [portadas.length]);

  return (
    <section className="relative bg-stone-900 text-white border-b border-stone-800 overflow-hidden">
      {/* Background photography with dignified dark scrim */}
      {portadas.length > 0 && (
        <div className="absolute inset-0 pointer-events-none z-0">
          {portadas.map((portada, idx) => (
            <img
              key={`${portada}-${idx}`}
              src={portada}
              alt=""
              aria-hidden="true"
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                idx === activePortada ? 'opacity-25' : 'opacity-0'
              }`}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-900/85 to-stone-900/90" />
        </div>
      )}

      {/* Editorial Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <nav aria-label="Breadcrumb" className="mb-4">
          <ol className="inline-flex items-center gap-2 text-xs sm:text-sm text-stone-400">
            <li>
              <Link
                href="/"
                className="hover:text-stone-200 transition-colors font-medium"
              >
                Inicio
              </Link>
            </li>
            <li className="flex items-center gap-2">
              <ChevronRight className="w-3.5 h-3.5 text-stone-500" />
              <span className="text-stone-200 font-semibold" aria-current="page">
                {breadcrumb}
              </span>
            </li>
          </ol>
        </nav>

        <div className="max-w-3xl">
          <span className="text-xs uppercase tracking-widest text-stone-400 font-semibold block mb-2">
            Universidad Pública de El Alto
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
            {title}
          </h1>
        </div>
      </div>
    </section>
  );
}
