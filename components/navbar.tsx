'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, ChevronDown } from 'lucide-react';
import { institutionApi, utils, DescripcionInstitucion, applyInstitutionalColors } from '@/lib/api';
import ThemeToggle from './theme-toggle';

interface NavItem {
  name: string;
  href?: string;
  children?: { name: string; href: string }[];
}

const navStructure: NavItem[] = [
  { name: 'Inicio', href: '/' },
  {
    name: 'Sobre Nosotros',
    children: [
      { name: 'El Área / Nosotros', href: '/nosotros' },
      { name: 'Carreras del Área', href: '/carreras' },
    ],
  },
  {
    name: 'Convocatorias y Cursos',
    children: [
      { name: 'Convocatorias', href: '/convocatorias' },
      { name: 'Comunicados', href: '/comunicados' },
      { name: 'Avisos', href: '/avisos' },
      { name: 'Cursos', href: '/cursos' },
      { name: 'Seminarios', href: '/seminarios' },
    ],
  },
  { name: 'Publicaciones', href: '/publicaciones' },
  { name: 'Eventos', href: '/eventos' },
  {
    name: 'Más',
    children: [
      { name: 'Servicios', href: '/servicios' },
      { name: 'Gacetas', href: '/gacetas' },
      { name: 'Videos', href: '/videos' },
      { name: 'Enlaces', href: '/enlaces' },
    ],
  },
  { name: 'Contactos', href: '/contacto' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [institucion, setInstitucion] = useState<DescripcionInstitucion | null>(null);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        const data = await institutionApi.getCurrentPrincipal();
        if (isMounted) {
          setInstitucion(data);
          if (data.colorinstitucion) {
            applyInstitutionalColors(data.colorinstitucion);
          }
        }
      } catch (error) {
        console.error('Error cargando datos de institución:', error);
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, []);

  const toggleDropdown = (name: string) => {
    setActiveDropdown(activeDropdown === name ? null : name);
  };

  const closeAll = () => {
    setIsOpen(false);
    setActiveDropdown(null);
  };

  const logoUrl = institucion ? utils.buildImageUrl(institucion.institucion_logo) : '';

  return (
    <header className="w-full sticky top-0 z-50">
      {/* 1. TOPBAR INSTITUCIONAL UPEA (Mezcla profunda de --brand-tertiary + --brand-primary con acentos --brand-secondary) */}
      <div
        className="text-xs border-b transition-colors duration-300"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--brand-primary) 28%, var(--brand-tertiary))',
          borderColor: 'color-mix(in srgb, var(--brand-secondary) 45%, transparent)',
          color: '#E2E8F0',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: 'var(--brand-secondary)' }}
            />
            <span className="font-bold text-white tracking-wide">UPEA</span>
            <span style={{ color: 'var(--brand-secondary-light)' }} className="hidden sm:inline">/</span>
            <span className="text-stone-200 hidden sm:inline">Universidad Pública de El Alto</span>
            <span style={{ color: 'var(--brand-secondary-light)' }} className="hidden md:inline">/</span>
            <span className="text-stone-300 hidden md:inline">Área de Ciencias y Artes</span>
          </div>

          <div className="flex items-center gap-4 text-stone-300">
            <span className="hidden lg:inline">Sede Central · Villa Esperanza</span>
            <Link
              href="/contacto"
              className="hover:text-white transition-colors duration-150 inline-flex items-center gap-1.5 font-semibold"
              style={{ color: 'var(--brand-secondary-light)' }}
            >
              <span>Atención y Canales</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. NAVBAR PRINCIPAL SINCRONIZADO CON TOKENS DINÁMICOS (Claro / Oscuro) */}
      <nav
        className="relative border-b transition-colors duration-300"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--brand-primary) 7%, var(--brand-surface))',
          borderColor: 'color-mix(in srgb, var(--brand-primary) 28%, var(--brand-border))',
        }}
      >
        {/* Línea cromática sutil inferior (--brand-primary → --brand-secondary) */}
        <div
          className="absolute inset-x-0 bottom-0 h-[2px] opacity-80 pointer-events-none"
          style={{
            background: 'linear-gradient(90deg, var(--brand-primary), var(--brand-secondary), var(--brand-primary))',
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 gap-6">
            {/* LOGOTIPO E IDENTIDAD INSTITUCIONAL */}
            <Link href="/" onClick={closeAll} className="flex items-center gap-3.5 group shrink-0">
              <div
                className="w-12 h-12 rounded-lg border flex items-center justify-center overflow-hidden shrink-0 transition-all duration-300 group-hover:scale-[1.03]"
                style={{
                  backgroundColor: 'var(--brand-surface-card)',
                  borderColor: 'var(--brand-border)',
                }}
              >
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt={institucion?.institucion_nombre || 'Logo'}
                    className="w-full h-full object-contain p-1"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <span
                    className="text-base font-bold"
                    style={{ color: 'var(--brand-ink)' }}
                  >
                    {institucion?.institucion_iniciales || 'UPEA'}
                  </span>
                )}
              </div>

              <div className="flex flex-col">
                <span
                  className="text-base sm:text-lg font-bold tracking-tight leading-tight transition-colors duration-200 group-hover:text-[var(--brand-primary-light)]"
                  style={{ color: 'var(--brand-ink)' }}
                >
                  {institucion?.institucion_nombre || 'Área de Ciencias y Artes del Hábitat'}
                </span>
                <span
                  className="text-xs font-normal transition-colors duration-300"
                  style={{ color: 'var(--brand-muted)' }}
                >
                  Área de Ciencias y Artes
                </span>
              </div>
            </Link>

            {/* ENLACES DE ESCRITORIO */}
            <div className="hidden lg:flex items-center gap-1">
              {navStructure.map((item) => {
                if (item.children) {
                  const isCurrentOpen = activeDropdown === item.name;
                  return (
                    <div
                      key={item.name}
                      className="relative"
                      onMouseEnter={() => setActiveDropdown(item.name)}
                      onMouseLeave={() => setActiveDropdown(null)}
                    >
                      <button
                        onClick={() => toggleDropdown(item.name)}
                        className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium rounded-md transition-colors duration-200 hover:bg-[var(--brand-primary-soft)]"
                        style={{
                          color: isCurrentOpen ? 'var(--brand-primary-light)' : 'var(--brand-ink)',
                          backgroundColor: isCurrentOpen ? 'var(--brand-primary-soft)' : undefined,
                        }}
                        aria-expanded={isCurrentOpen}
                      >
                        <span>{item.name}</span>
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-150 ${
                            isCurrentOpen ? 'rotate-180' : 'opacity-65'
                          }`}
                        />
                      </button>

                      {/* Dropdown panel */}
                      {isCurrentOpen && (
                        <div className="absolute top-full left-0 pt-1.5 w-56 z-50">
                          <div
                            className="border rounded-lg shadow-lg py-1.5 overflow-hidden transition-colors duration-300"
                            style={{
                              backgroundColor: 'var(--brand-surface)',
                              borderColor: 'var(--brand-border)',
                            }}
                          >
                            {item.children.map((sub) => (
                              <Link
                                key={sub.name}
                                href={sub.href}
                                onClick={closeAll}
                                className="block px-4 py-2 text-sm transition-colors duration-150 hover:bg-[var(--brand-primary-soft)] hover:text-[var(--brand-primary-light)]"
                                style={{ color: 'var(--brand-ink)' }}
                              >
                                {sub.name}
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.name}
                    href={item.href || '/'}
                    onClick={closeAll}
                    className="px-3.5 py-2 text-sm font-medium rounded-md transition-colors duration-200 hover:bg-[var(--brand-primary-soft)] hover:text-[var(--brand-primary-light)]"
                    style={{ color: 'var(--brand-ink)' }}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </div>

            {/* ACCESO RÁPIDO, SELECTOR DE TEMA (SOL / LUNA) Y TRIGGER MÓVIL */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              <ThemeToggle />

              <Link
                href="/convocatorias"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
                style={{
                  background: 'linear-gradient(135deg, var(--brand-primary), color-mix(in srgb, var(--brand-primary) 75%, var(--brand-secondary)))',
                  color: 'var(--brand-on-primary)',
                  boxShadow: '0 6px 18px -4px var(--brand-primary-glow)',
                }}
              >
                <span>Convocatorias</span>
              </Link>

              <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="lg:hidden p-2 rounded-md transition-colors hover:bg-[var(--brand-primary-soft)]"
                style={{ color: 'var(--brand-ink)' }}
                aria-label="Abrir menú"
              >
                {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* MENÚ MÓVIL */}
        {isOpen && (
          <div
            className="lg:hidden border-t px-4 py-5 space-y-2 transition-colors duration-300"
            style={{
              backgroundColor: 'var(--brand-surface)',
              borderColor: 'var(--brand-border)',
            }}
          >
            {navStructure.map((item) => {
              if (item.children) {
                const isExpanded = activeDropdown === item.name;
                return (
                  <div
                    key={item.name}
                    className="border-b pb-2"
                    style={{ borderColor: 'var(--brand-border)' }}
                  >
                    <button
                      onClick={() => toggleDropdown(item.name)}
                      className="w-full flex items-center justify-between py-2 text-sm font-semibold"
                      style={{ color: 'var(--brand-ink)' }}
                    >
                      <span>{item.name}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {isExpanded && (
                      <div className="pl-3 py-1 space-y-1">
                        {item.children.map((sub) => (
                          <Link
                            key={sub.name}
                            href={sub.href}
                            onClick={closeAll}
                            className="block py-1.5 text-sm transition-colors hover:text-[var(--brand-primary-light)]"
                            style={{ color: 'var(--brand-muted)' }}
                          >
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.name}
                  href={item.href || '/'}
                  onClick={closeAll}
                  className="block py-2 text-sm font-semibold border-b"
                  style={{
                    color: 'var(--brand-ink)',
                    borderColor: 'var(--brand-border)',
                  }}
                >
                  {item.name}
                </Link>
              );
            })}

            <div className="pt-3 flex flex-col gap-2">
              <Link
                href="/convocatorias"
                onClick={closeAll}
                className="w-full block text-center py-2.5 rounded-md text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--brand-primary)',
                  color: 'var(--brand-on-primary)',
                }}
              >
                Convocatorias Vigentes
              </Link>
              <Link
                href="/contacto"
                onClick={closeAll}
                className="w-full block text-center py-2.5 rounded-md text-xs font-semibold border"
                style={{
                  backgroundColor: 'var(--brand-surface-card)',
                  borderColor: 'var(--brand-border)',
                  color: 'var(--brand-ink)',
                }}
              >
                Información y Canales
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
