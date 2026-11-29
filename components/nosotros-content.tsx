'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Briefcase,
  Target,
  Eye,
  Users,
  Building2,
  MapPin,
  TrendingUp,
  FileText,
  Video,
  Award,
  Calendar,
  Link as LinkIcon,
  ChevronRight,
  User,
  Loader2,
  Network,
  Download,
} from 'lucide-react';
import { api, utils, Autoridad } from '@/lib/api';
import { sanitizeHtml } from '@/lib/sanitize';

interface NosotrosContentProps {
  colors?: { primario: string; secundario: string; terciario: string };
}

export default function NosotrosContent({}: NosotrosContentProps) {
  const [institucion, setInstitucion] = useState<any>(null);
  const [autoridades, setAutoridades] = useState<Autoridad[]>([]);
  const [loading, setLoading] = useState(true);

  const [counts, setCounts] = useState({
    convocatorias: 0,
    comunicados: 0,
    avisos: 0,
    seminarios: 0,
    cursos: 0,
    servicios: 0,
    ofertas: 0,
    publicaciones: 0,
    gacetas: 0,
    eventos: 0,
    videos: 0,
    enlaces: 0,
  });

  useEffect(() => {
    let isMounted = true;
    const cargarTodo = async () => {
      try {
        const [instData, contentData, eventsData, resourcesData] = await Promise.all([
          api.institution.getCurrentPrincipal(),
          api.content.getAll(),
          api.events.getAll(),
          api.resources.getAll(),
        ]);

        if (isMounted) {
          setInstitucion(instData);
          setAutoridades(contentData.autoridad || []);

          setCounts({
            convocatorias: (eventsData.convocatorias || []).length,
            comunicados: 0,
            avisos: 0,
            seminarios: (eventsData.cursos || []).filter((c: any) =>
              c.tipo_curso_otro?.tipo_conv_curso_nombre
                ?.toLowerCase()
                .includes('seminario')
            ).length,
            cursos: (eventsData.cursos || []).length,
            servicios: (eventsData.serviciosCarrera || []).length,
            ofertas: (eventsData.ofertasAcademicas || []).length,
            publicaciones: (resourcesData.upea_publicaciones || []).length,
            gacetas: (eventsData.upea_gaceta_universitaria || []).length,
            eventos: (eventsData.upea_evento || []).length,
            videos: (contentData.upea_videos || []).length,
            enlaces: (resourcesData.linksExternoInterno || []).length,
          });
        }
      } catch (error) {
        console.error('Error cargando nosotros:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    cargarTodo();
    return () => {
      isMounted = false;
    };
  }, []);

  const categoriesData = [
    { name: 'Convocatorias', count: counts.convocatorias, href: '/convocatorias', icon: FileText },
    { name: 'Comunicados', count: counts.comunicados, href: '/comunicados', icon: FileText },
    { name: 'Avisos', count: counts.avisos, href: '/avisos', icon: FileText },
    { name: 'Seminarios', count: counts.seminarios, href: '/seminarios', icon: Video },
    { name: 'Cursos', count: counts.cursos, href: '/cursos', icon: BookOpen },
    { name: 'Servicios', count: counts.servicios, href: '/servicios', icon: Briefcase },
    { name: 'Ofertas Académicas', count: counts.ofertas, href: '/ofertas', icon: Award },
    { name: 'Publicaciones', count: counts.publicaciones, href: '/publicaciones', icon: FileText },
    { name: 'Gaceta', count: counts.gacetas, href: '/gacetas', icon: FileText },
    { name: 'Eventos', count: counts.eventos, href: '/eventos', icon: Calendar },
    { name: 'Videos', count: counts.videos, href: '/videos', icon: Video },
    { name: 'Enlaces', count: counts.enlaces, href: '/enlaces', icon: LinkIcon },
  ].filter((cat) => cat.count > 0);

  if (loading) {
    return (
      <section className="py-20 bg-stone-50 border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-3 px-5 py-3 rounded-lg border border-stone-200 bg-white shadow-sm">
            <Loader2 className="w-5 h-5 text-stone-600 animate-spin" />
            <span className="text-stone-700 text-sm font-medium">
              Cargando información institucional...
            </span>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 sm:py-24 bg-stone-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Main Content Area (8 cols) */}
          <div className="lg:col-span-8 space-y-12">
            {/* Perfil Profesional */}
            <article className="bg-white rounded-xl border border-stone-200 p-8 sm:p-10 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-800 shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider font-semibold text-stone-500 block">
                    Formación Académica
                  </span>
                  <h3 className="text-2xl font-bold text-stone-900">
                    Perfil Profesional
                  </h3>
                </div>
              </div>
              <div
                className="text-stone-700 text-base leading-relaxed space-y-4 content-html"
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(institucion?.institucion_objetivos),
                }}
              />
            </article>

            {/* Campo de Trabajo */}
            <article className="bg-white rounded-xl border border-stone-200 p-8 sm:p-10 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-800 shrink-0">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider font-semibold text-stone-500 block">
                    Inserción Laboral
                  </span>
                  <h3 className="text-2xl font-bold text-stone-900">
                    Campo de Trabajo y Ejercicio Profesional
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    icon: Building2,
                    title: 'Diseño Arquitectónico',
                    desc: 'Desarrollo de proyectos arquitectónicos residenciales, comerciales, culturales, educativos e institucionales.',
                  },
                  {
                    icon: MapPin,
                    title: 'Urbanismo y Planificación',
                    desc: 'Diseño urbano, ordenamiento territorial, intervención del espacio público y hábitat sostenible.',
                  },
                  {
                    icon: TrendingUp,
                    title: 'Construcción y Supervisión',
                    desc: 'Dirección, seguimiento y fiscalización técnica de obras y procesos constructivos contemporáneos.',
                  },
                  {
                    icon: Target,
                    title: 'Interiorismo y Patrimonio',
                    desc: 'Diseño de interiores, restauración, conservación del patrimonio edificado y valor cultural.',
                  },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-white hover:border-stone-400 transition-colors"
                  >
                    <item.icon className="w-6 h-6 text-stone-700 mb-3 stroke-[1.75]" />
                    <h4 className="font-bold text-stone-900 text-base mb-1">
                      {item.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </article>

            {/* Misión y Visión Side-by-Side */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl border border-stone-200 p-6 sm:p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-9 h-9 rounded-lg bg-stone-900 text-white flex items-center justify-center shrink-0">
                    <Target className="w-4 h-4" />
                  </div>
                  <h3 className="text-xl font-bold text-stone-900">Misión</h3>
                </div>
                <div
                  className="text-stone-700 text-sm sm:text-base leading-relaxed content-html"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeHtml(institucion?.institucion_mision),
                  }}
                />
              </div>

              <div className="bg-white rounded-xl border border-stone-200 p-6 sm:p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-9 h-9 rounded-lg bg-stone-900 text-white flex items-center justify-center shrink-0">
                    <Eye className="w-4 h-4" />
                  </div>
                  <h3 className="text-xl font-bold text-stone-900">Visión</h3>
                </div>
                <div
                  className="text-stone-700 text-sm sm:text-base leading-relaxed content-html"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeHtml(institucion?.institucion_vision),
                  }}
                />
              </div>
            </div>

            {/* Organigrama Institucional */}
            <article className="bg-white rounded-xl border border-stone-200 p-8 sm:p-10 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-800 shrink-0">
                    <Network className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wider font-semibold text-stone-500 block">
                      Estructura Jerárquica
                    </span>
                    <h3 className="text-2xl font-bold text-stone-900">
                      Organigrama Institucional
                    </h3>
                  </div>
                </div>

                {institucion?.institucion_organigrama && (
                  <a
                    href={utils.buildImageUrl(institucion.institucion_organigrama)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white shadow-sm hover:opacity-90 active:scale-95 transition-all"
                    style={{ backgroundColor: 'var(--color-primario, #2f4f7f)' }}
                  >
                    <Download className="w-4 h-4" />
                    <span>Descargar Documento</span>
                  </a>
                )}
              </div>

              <p className="text-stone-600 text-sm leading-relaxed mb-6 font-normal">
                Organigrama funcional de la Decanatura del Área de Ciencias y Artes del Hábitat de la Universidad Pública de El Alto, aprobado por resolución del Honorable Consejo Universitario.
              </p>

              {institucion?.institucion_organigrama ? (
                (() => {
                  const orgUrl = utils.buildImageUrl(institucion.institucion_organigrama);
                  const isPdf = /\.pdf(\?.*)?$/i.test(orgUrl);
                  return (
                    <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 overflow-hidden">
                      {isPdf ? (
                        <iframe
                          src={orgUrl}
                          title="Organigrama Institucional PDF"
                          className="w-full h-[520px] rounded-lg bg-white border border-stone-200"
                        />
                      ) : (
                        <img
                          src={orgUrl}
                          alt="Organigrama Institucional"
                          className="w-full max-h-[500px] object-contain rounded-lg bg-white p-2 border border-stone-200"
                        />
                      )}
                    </div>
                  );
                })()
              ) : (
                <div className="p-6 rounded-xl border border-dashed border-stone-300 bg-stone-50 text-center">
                  <Building2 className="w-8 h-8 text-stone-400 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-stone-800">
                    Estructura Oficial en Proceso de Digitalización
                  </p>
                  <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
                    El documento oficial aprobado por el Honorable Consejo Universitario se encuentra en archivo de Decanatura y estará disponible para consulta pública en breve.
                  </p>
                </div>
              )}
            </article>

            {/* Autoridades Section */}
            {autoridades.length > 0 && (
              <div className="bg-white rounded-xl border border-stone-200 p-8 sm:p-10 shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-10 h-10 rounded-lg bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-800 shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wider font-semibold text-stone-500 block">
                      Equipo Directivo
                    </span>
                    <h3 className="text-2xl font-bold text-stone-900">
                      Nuestras Autoridades
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {autoridades.map((aut, idx) => {
                    const initials = aut.nombre_autoridad
                      ? aut.nombre_autoridad
                          .split(' ')
                          .filter((n) => n.length > 0)
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase()
                      : 'AU';

                    return (
                      <div
                        key={aut.id_autoridad || idx}
                        className="bg-stone-50 rounded-lg border border-stone-200 overflow-hidden flex flex-col"
                      >
                        <div className="relative aspect-square bg-stone-100 border-b border-stone-200">
                          {aut.foto_autoridad ? (
                            <img
                              src={utils.buildImageUrl(aut.foto_autoridad)}
                              alt={aut.nombre_autoridad || ''}
                              className="w-full h-full object-cover object-top"
                              loading="lazy"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-stone-400">
                              <User className="w-10 h-10 stroke-1 mb-1 text-stone-300" />
                              <span className="text-base font-bold text-stone-400">
                                {initials}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="p-4 flex-1 flex flex-col justify-between">
                          <div>
                            <h4 className="font-bold text-stone-900 text-sm leading-snug">
                              {aut.nombre_autoridad}
                            </h4>
                            <span className="text-xs font-semibold text-stone-600 block mt-1">
                              {aut.cargo_autoridad}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar (4 cols) */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm">
              <h3 className="text-xs uppercase tracking-widest font-semibold text-stone-900 pb-3 mb-4 border-b border-stone-100">
                Secciones Disponibles
              </h3>

              <div className="space-y-1.5">
                {categoriesData.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <Link
                      key={cat.name}
                      href={cat.href}
                      className="group flex items-center justify-between p-2.5 rounded-lg hover:bg-stone-50 text-stone-700 hover:text-stone-900 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 text-sm font-medium">
                        <Icon className="w-4 h-4 text-stone-500 group-hover:text-stone-900" />
                        <span>{cat.name}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-xs font-semibold bg-stone-100 text-stone-700 group-hover:bg-stone-900 group-hover:text-white transition-colors">
                        {cat.count}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Quick Contact Card */}
            <div className="bg-stone-900 text-white rounded-xl p-6 shadow-sm">
              <h4 className="text-base font-bold mb-1">
                ¿Consultas Académicas?
              </h4>
              <p className="text-stone-400 text-xs sm:text-sm leading-relaxed mb-4">
                Comunícate con nuestras oficinas o visita nuestras instalaciones en el campus universitario.
              </p>
              <Link
                href="/contacto"
                className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-lg bg-white text-stone-900 hover:bg-stone-100 font-semibold text-xs sm:text-sm transition-colors"
              >
                Canales de Atención
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
