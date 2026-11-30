// lib/api.ts

import { fetchUpea } from './upea-upstream';

// ============================================
// CONFIGURACIÓN Y CLIENTE HTTP
// ============================================

// URL pública usada solo para construir enlaces de imágenes (no requiere token).
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://apiadministrador.upea.bo';
// Ruta del proxy interno (app/api/upea/[...path]/route.ts) que usan los componentes del navegador.
const PROXY_BASE = '/api/upea';
// En el navegador, cuánto tiempo (ms) se reutiliza una respuesta ya recibida.
const CLIENT_CACHE_MS = 60_000;
const INSTITUCION_ID = process.env.NEXT_PUBLIC_INSTITUCION_ID || '63';
const AREA_ID = 6;

// ============================================
// MONITOREO DE ESTADO DEL SERVIDOR
// ============================================

/**
 * Tipo de falla detectada al consultar la API:
 * - 'network': no hubo respuesta (sin conexión, DNS, CORS bloqueado, servidor apagado).
 * - 'auth':    la API respondió 401/403 (token ausente o inválido, dominio no autorizado).
 * - 'server':  la API respondió 5xx (error interno, mantenimiento, 502/503/504).
 */
export type ServerErrorKind = 'network' | 'auth' | 'server';

export interface ServerStatus {
  isError: boolean;
  kind?: ServerErrorKind;
  statusCode?: number;
  message?: string;
  endpoint?: string;
  timestamp?: number;
}

type ServerStatusListener = (status: ServerStatus) => void;
const serverStatusListeners = new Set<ServerStatusListener>();

let currentServerStatus: ServerStatus = { isError: false };

export const serverStatus = {
  get(): ServerStatus {
    return currentServerStatus;
  },
  set(status: ServerStatus) {
    currentServerStatus = status;
    serverStatusListeners.forEach((fn) => {
      try {
        fn(status);
      } catch (err) {
        console.error('Error en listener de serverStatus:', err);
      }
    });
  },
  subscribe(fn: ServerStatusListener): () => void {
    serverStatusListeners.add(fn);
    fn(currentServerStatus);
    return () => {
      serverStatusListeners.delete(fn);
    };
  },
};

/** Extrae el campo "message" del cuerpo JSON de error de la API, si existe. */
async function readApiErrorMessage(response: Response): Promise<string | undefined> {
  try {
    const body = await response.json();
    return typeof body?.message === 'string' && body.message.trim() ? body.message.trim() : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Caché del navegador para no repetir la misma petición:
 * - si varios componentes piden el mismo endpoint a la vez, comparten una sola petición;
 * - si se vuelve a pedir dentro de CLIENT_CACHE_MS, se reutiliza la respuesta.
 * Se devuelve una copia (structuredClone) para que ningún componente modifique los datos de otro.
 */
const clientCache = new Map<string, { promise: Promise<unknown>; expires: number }>();

const isBrowser = () => typeof window !== 'undefined';

/**
 * Hace la petición según dónde se ejecute el código:
 * - Navegador → proxy interno /api/upea/... (sin token).
 * - Servidor  → API institucional directa con token (lib/upea-upstream.ts).
 */
function requestUpea(endpoint: string, options?: RequestInit): Promise<Response> {
  if (isBrowser()) {
    return fetch(`${PROXY_BASE}${endpoint}`, { headers: { Accept: 'application/json' } });
  }
  const revalidate = (options as { next?: { revalidate?: number } } | undefined)?.next?.revalidate ?? 0;
  return fetchUpea(endpoint.replace(/^\/+/, ''), revalidate);
}

// Cliente HTTP base
const apiClient = {
  institucionId: INSTITUCION_ID,

  async fetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
    if (!isBrowser()) {
      return this.fetchUncached<T>(endpoint, options);
    }

    const cached = clientCache.get(endpoint);
    if (cached && cached.expires > Date.now()) {
      return structuredClone(await cached.promise) as T;
    }

    const promise = this.fetchUncached<T>(endpoint, options);
    clientCache.set(endpoint, { promise, expires: Date.now() + CLIENT_CACHE_MS });
    // Si falla, se quita de la caché para que el siguiente intento (p. ej. "Reintentar") vuelva a consultar.
    promise.catch(() => clientCache.delete(endpoint));

    return structuredClone(await promise) as T;
  },

  async fetchUncached<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = isBrowser() ? `${PROXY_BASE}${endpoint}` : endpoint;

    // 1) Error de red: no llegó ninguna respuesta del servidor.
    let response: Response;
    try {
      response = await requestUpea(endpoint, options);
    } catch (err) {
      serverStatus.set({
        isError: true,
        kind: 'network',
        endpoint: url,
        message: 'No se pudo conectar con el servidor de datos (sin conexión, bloqueo de red o servidor apagado).',
        timestamp: Date.now(),
      });
      throw err;
    }

    // 2) El servidor respondió, pero con un código de error.
    if (!response.ok) {
      const apiMessage = await readApiErrorMessage(response);
      const kind: ServerErrorKind | null =
        response.status === 401 || response.status === 403
          ? 'auth'
          : response.status >= 500
            ? 'server'
            : null; // 404 y otros 4xx: fallo puntual de un recurso, no se muestra el aviso global

      if (kind) {
        serverStatus.set({
          isError: true,
          kind,
          statusCode: response.status,
          endpoint: url,
          message: apiMessage || response.statusText || undefined,
          timestamp: Date.now(),
        });
      }
      throw new Error(`Error ${response.status}: ${apiMessage || response.statusText}`);
    }

    // 3) Respuesta exitosa: si había un aviso activo, se retira.
    if (currentServerStatus.isError) {
      serverStatus.set({ isError: false });
    }

    return (await response.json()) as T;
  },

  institutionEndpoint(path: string): string {
    return `/institucion/${this.institucionId}${path}`;
  },

  buildImageUrl(imagePath: string | null): string {
    if (!imagePath) return '/placeholder.png';
    if (imagePath.startsWith('http')) return imagePath;
    if (imagePath.startsWith('/storage')) {
      return `${API_BASE_URL}${imagePath}`;
    }
    return `${API_BASE_URL}/storage/imagenes/instituciones/${imagePath}`;
  }
};

// ============================================
// TIPOS / INTERFACES
// ============================================

export interface ColorInstitucion {
  id_color: number;
  color_primario: string;
  color_secundario: string;
  color_terciario: string;
}

export interface DescripcionInstitucion {
  institucion_id: number;
  institucion_nombre: string;
  institucion_iniciales: string;
  institucion_nombre_iniciales: string;
  institucion_logo: string;
  institucion_historia: string;
  institucion_mision: string;
  institucion_vision: string;
  institucion_facebook: string;
  institucion_youtube: string;
  institucion_twitter: string;
  institucion_direccion: string;
  institucion_celular1: number;
  institucion_celular2: number;
  institucion_telefono1: number;
  institucion_telefono2: number;
  institucion_correo1: string;
  institucion_correo2: string;
  institucion_api_google_map: string;
  institucion_objetivos: string;
  institucion_sobre_ins: string;
  institucion_link_video_vision: string;
  institucion_organigrama?: string;
  colorinstitucion: ColorInstitucion[];
}

export interface Autoridad {
  id_autoridad: number;
  foto_autoridad: string | null;
  nombre_autoridad: string | null;
  cargo_autoridad: string;
  facebook_autoridad: string;
  celular_autoridad: string | null;
  twiter_autoridad: string;
}

export interface Portada {
  portada_id: number;
  portada_imagen: string;
  portada_titulo: string;
  portada_subtitulo: string;
}

export interface Ubicacion {
  id_ubicacion: number;
  ubicacion_imagen: string;
  ubicacion_titulo: string;
  ubicacion_descripcion: string;
  ubicacion_latitud: string;
  ubicacion_longitud: string;
  ubicacion_estado: string;
}

export interface Video {
  video_id: number;
  video_enlace: string;
  video_titulo: string;
  video_breve_descripcion: string;
  video_estado: number;
  video_tipo: string;
}

export interface Publicacion {
  publicaciones_id: number;
  publicaciones_titulo: string;
  publicaciones_imagen: string;
  publicaciones_descripcion: string;
  publicaciones_documento: string;
  publicaciones_fecha: string;
  publicaciones_autor: string;
  publicaciones_tipo: string;
}

export interface LinkExterno {
  id_link: number;
  imagen: string;
  nombre: string;
  url_link: string;
  estado: number;
  tipo: string;
}

export interface Evento {
  evento_id: number;
  evento_titulo: string;
  evento_imagen: string;
  evento_descripcion: string;
  evento_fecha: string;
  evento_hora: string;
  evento_lugar: string;
  tipo_evento: string;
  galeria: any[];
}

export interface Gaceta {
  gaceta_id: number;
  gaceta_titulo: string;
  gaceta_fecha: string;
  gaceta_documento: string;
  gaceta_tipo: string;
}

export interface Curso {
  iddetalle_cursos_academicos: number;
  det_img_portada: string;
  det_titulo: string;
  det_descripcion: string;
  det_costo: number;
  det_costo_ext: number;
  det_costo_profe: number;
  det_cupo_max: number;
  det_carga_horaria: number;
  det_lugar_curso: string;
  det_modalidad: string;
  det_fecha_ini: string;
  det_fecha_fin: string;
  det_codigo: string;
  det_hora_ini: string;
  det_grupo_whatssap: string;
  det_version: string;
  det_estado: string;
  idtipo_curso_otros: number;
  tipo_curso_otro: {
    tipo_conv_curso_nombre: string;
    tipo_conv_curso_estado: string;
  };
  facilitadores: any[];
}

export interface Convocatoria {
  idconvocatorias: number;
  con_foto_portada: string;
  con_titulo: string;
  con_descripcion: string;
  con_estado: string;
  con_fecha_inicio: string;
  con_fecha_fin: string;
  tipo_conv_comun: {
    idtipo_conv_comun: number;
    tipo_conv_comun_titulo: string;
    tipo_conv_comun_estado: string;
  };
}

export interface ServicioCarrera {
  serv_id: number;
  serv_imagen: string;
  serv_nombre: string;
  serv_descripcion: string;
  serv_nro_celular: number;
  serv_active: string;
  imagen: Array<{
    serv_imag_id: number;
    serv_imagen: string;
    serv_id: number;
  }>;
}

export interface AreaCarreraBase {
  institucion_id: number;
  carrera: string;
  nombre_simple?: string;
  tipo_gestion?: string;
  sede?: string;
  direccion?: string;
  telefono?: string | number;
  estado?: string;
  logo?: string | null;
  institucion_logo?: string | null;
}

export interface AreaItem {
  id_area: number;
  area: string;
  carreras: AreaCarreraBase[];
}

export interface CarreraEnriquecida {
  institucion_id: number;
  carrera: string;
  nombre_simple: string;
  tipo_gestion: string;
  sede: string;
  direccion: string;
  telefono: string;
  institucion_iniciales: string;
  logoUrl: string | null;
  institucion_sobre_ins: string;
  sobreInsResumen: string;
  institucion_mision: string;
  institucion_vision: string;
  institucion_objetivos: string;
  institucion_historia: string;
  institucion_correo1: string;
  institucion_correo2: string;
  institucion_facebook: string;
  institucion_youtube: string;
  institucion_twitter: string;
  institucion_organigrama: string;
  institucion_api_google_map: string;
  colorinstitucion: ColorInstitucion | null;
}

export interface OfertaAcademica {
  ofertas_id: number;
  ofertas_titulo: string;
  ofertas_descripcion: string;
  ofertas_inscripciones_ini: string;
  ofertas_inscripciones_fin: string;
  ofertas_fecha_examen: string;
  ofertas_imagen: string;
  ofertas_referencia: string;
  ofertas_estado: number;
}

// ============================================
// CONTINGENCIA / DEFAULTS ANTE CAÍDAS DE RED/502
// ============================================

export const DEFAULT_INSTITUCION: DescripcionInstitucion = {
  institucion_id: 63,
  institucion_nombre: 'Área de Ciencias y Artes del Hábitat',
  institucion_iniciales: 'CYAH',
  institucion_nombre_iniciales: 'UPEA - Ciencias y Artes del Hábitat',
  institucion_logo: '',
  institucion_historia: '<p>La Decanatura del Área de Ciencias y Artes del Hábitat de la Universidad Pública de El Alto (UPEA) articula la formación académica, investigación proyectual y creación artística comprometida con la transformación social y el desarrollo urbano-cultural sostenible.</p>',
  institucion_mision: '<p>Dirigir y fortalecer la formación integral en las carreras de Arquitectura y Artes Plásticas, promoviendo la excelencia académica, científica, humanística y artística al servicio de la sociedad.</p>',
  institucion_vision: '<p>Ser un Área académica referente a nivel nacional e internacional en el diseño del hábitat, el urbanismo sustentable y la expresión artística con identidad cultural y compromiso social.</p>',
  institucion_facebook: 'https://www.facebook.com/UPEAOficial',
  institucion_youtube: 'https://www.youtube.com/@upeabolivia',
  institucion_twitter: 'https://twitter.com/UPEABolivia',
  institucion_direccion: 'Av. Sucre A s/n, Villa Esperanza, El Alto - Bolivia',
  institucion_celular1: 71500000,
  institucion_celular2: 0,
  institucion_telefono1: 22844177,
  institucion_telefono2: 0,
  institucion_correo1: 'cienciasyartes@upea.bo',
  institucion_correo2: 'decanatura.cyah@upea.bo',
  institucion_api_google_map: 'https://maps.google.com/maps?q=Universidad+Publica+de+El+Alto&t=&z=15&ie=UTF8&iwloc=&output=embed',
  institucion_objetivos: '<p>Consolidar políticas académicas, de investigación e interacción social entre las carreras del Área de Ciencias y Artes del Hábitat, fomentando el pensamiento crítico y la ética profesional.</p>',
  institucion_sobre_ins: 'Decanatura del Área de Ciencias y Artes del Hábitat - Universidad Pública de El Alto',
  institucion_link_video_vision: '',
  institucion_organigrama: '',
  colorinstitucion: [
    {
      id_color: 1,
      color_primario: '#345FFD',
      color_secundario: '#E45E18',
      color_terciario: '#000000',
    },
  ],
};

export const DEFAULT_AUTORIDADES: Autoridad[] = [
  {
    id_autoridad: 1,
    foto_autoridad: null,
    nombre_autoridad: 'Decanato de Área',
    cargo_autoridad: 'Decano de Ciencias y Artes',
    facebook_autoridad: 'https://www.facebook.com/UPEAOficial',
    celular_autoridad: '71500000',
    twiter_autoridad: '',
  },
  {
    id_autoridad: 2,
    foto_autoridad: null,
    nombre_autoridad: 'Dirección de Carrera',
    cargo_autoridad: 'Director de Carrera',
    facebook_autoridad: 'https://www.facebook.com/UPEAOficial',
    celular_autoridad: '71500000',
    twiter_autoridad: '',
  },
];

export const DEFAULT_PORTADAS: Portada[] = [
  {
    portada_id: 1,
    portada_imagen: '/green-building.jpg',
    portada_titulo: 'Formación de Excelencia en Ciencias y Artes',
    portada_subtitulo: 'Universidad Pública de El Alto',
  },
  {
    portada_id: 2,
    portada_imagen: '/transit-hub.jpg',
    portada_titulo: 'Innovación, Hábitat y Desarrollo Sostenible',
    portada_subtitulo: 'Carrera de Arquitectura',
  },
];

// ============================================
// SERVICIOS - INSTITUCIÓN PRINCIPAL
// ============================================

export const institutionApi = {
  async getPrincipal(id?: string | number): Promise<DescripcionInstitucion> {
    const institucionId = id || apiClient.institucionId;
    try {
      const response = await apiClient.fetch<{ Descripcion: DescripcionInstitucion }>(
        `/institucionesPrincipal/${institucionId}`
      );
      if (response && response.Descripcion) {
        return response.Descripcion;
      }
      return DEFAULT_INSTITUCION;
    } catch {
      return DEFAULT_INSTITUCION;
    }
  },

  async getCurrentPrincipal(): Promise<DescripcionInstitucion> {
    return this.getPrincipal();
  },
};

// ============================================
// SERVICIOS - CONTENIDO (Autoridades, Portada, Videos)
// ============================================

export const contentApi = {
  async getAll(): Promise<{
    autoridad: Autoridad[];
    portada: Portada[];
    ubicacion: Ubicacion[];
    upea_videos: Video[];
  }> {
    try {
      const data = await apiClient.fetch<{
        autoridad?: Autoridad[];
        portada?: Portada[];
        ubicacion?: Ubicacion[];
        upea_videos?: Video[];
      }>(apiClient.institutionEndpoint('/contenido'));

      return {
        autoridad: data.autoridad && data.autoridad.length > 0 ? data.autoridad : DEFAULT_AUTORIDADES,
        portada: data.portada && data.portada.length > 0 ? data.portada : DEFAULT_PORTADAS,
        ubicacion: data.ubicacion || [],
        upea_videos: data.upea_videos || [],
      };
    } catch {
      return {
        autoridad: DEFAULT_AUTORIDADES,
        portada: DEFAULT_PORTADAS,
        ubicacion: [],
        upea_videos: [],
      };
    }
  },

  async getAutoridades(): Promise<Autoridad[]> {
    const data = await this.getAll();
    return data.autoridad;
  },

  async getPortadas(): Promise<Portada[]> {
    const data = await this.getAll();
    return data.portada;
  },

  async getUbicacion(): Promise<Ubicacion[]> {
    const data = await this.getAll();
    return data.ubicacion;
  },

  async getVideos(): Promise<Video[]> {
    const data = await this.getAll();
    return data.upea_videos;
  },
};

// ============================================
// SERVICIOS - RECURSOS (Publicaciones, Links)
// ============================================

export const resourcesApi = {
  async getAll(): Promise<{
    upea_publicaciones: Publicacion[];
    linksExternoInterno: LinkExterno[];
    links: any[];
  }> {
    try {
      const data = await apiClient.fetch<any>(apiClient.institutionEndpoint('/recursos'));
      return {
        upea_publicaciones: data.upea_publicaciones || [],
        linksExternoInterno: data.linksExternoInterno || [],
        links: data.links || [],
      };
    } catch {
      return {
        upea_publicaciones: [],
        linksExternoInterno: [],
        links: [],
      };
    }
  },

  async getPublicaciones(): Promise<Publicacion[]> {
    const data = await this.getAll();
    return data.upea_publicaciones;
  },

  async getLinks(): Promise<LinkExterno[]> {
    const data = await this.getAll();
    return data.linksExternoInterno.filter(link => link.estado === 1);
  },
};

// ============================================
// SERVICIOS - EVENTOS, GACETAS, CURSOS, etc.
// ============================================

export const eventsApi = {
  async getAll(): Promise<{
    upea_gaceta_universitaria: Gaceta[];
    upea_evento: Evento[];
    cursos: Curso[];
    convocatorias: Convocatoria[];
    serviciosCarrera: ServicioCarrera[];
    ofertasAcademicas: OfertaAcademica[];
  }> {
    try {
      const data = await apiClient.fetch<any>(apiClient.institutionEndpoint('/gacetaEventos'));
      return {
        upea_gaceta_universitaria: data.upea_gaceta_universitaria || [],
        upea_evento: data.upea_evento || [],
        cursos: data.cursos || [],
        convocatorias: data.convocatorias || [],
        serviciosCarrera: data.serviciosCarrera || [],
        ofertasAcademicas: data.ofertasAcademicas || [],
      };
    } catch {
      return {
        upea_gaceta_universitaria: [],
        upea_evento: [],
        cursos: [],
        convocatorias: [],
        serviciosCarrera: [],
        ofertasAcademicas: [],
      };
    }
  },

  async getGacetas(): Promise<Gaceta[]> {
    const data = await this.getAll();
    return data.upea_gaceta_universitaria;
  },

  async getEventos(): Promise<Evento[]> {
    const data = await this.getAll();
    return data.upea_evento;
  },

  async getCursos(): Promise<Curso[]> {
    const data = await this.getAll();
    return data.cursos;
  },

  async getConvocatorias(): Promise<Convocatoria[]> {
    const data = await this.getAll();
    return data.convocatorias;
  },

  async getServiciosCarrera(): Promise<ServicioCarrera[]> {
    const data = await this.getAll();
    return data.serviciosCarrera;
  },

  async getOfertasAcademicas(): Promise<OfertaAcademica[]> {
    const data = await this.getAll();
    return data.ofertasAcademicas;
  },
};

// ============================================
// UTILIDADES Y COLORES DINÁMICOS
// ============================================

export function hexToRgb(hex: string): string | null {
  if (!hex) return null;
  const cleanHex = hex.replace('#', '').trim();
  if (cleanHex.length === 3) {
    const r = parseInt(cleanHex[0] + cleanHex[0], 16);
    const g = parseInt(cleanHex[1] + cleanHex[1], 16);
    const b = parseInt(cleanHex[2] + cleanHex[2], 16);
    return `${r}, ${g}, ${b}`;
  }
  if (cleanHex.length === 6) {
    const r = parseInt(cleanHex.substring(0, 2), 16);
    const g = parseInt(cleanHex.substring(2, 4), 16);
    const b = parseInt(cleanHex.substring(4, 6), 16);
    return `${r}, ${g}, ${b}`;
  }
  return null;
}

/**
 * Calcula la luminancia relativa WCAG de un color hex y devuelve '#FFFFFF' o '#0F172A'
 * para garantizar legibilidad automática en botones y badges dinámicos.
 */
export function getContrastTextColor(hex: string): '#FFFFFF' | '#0F172A' {
  const rgbStr = hexToRgb(hex);
  if (!rgbStr) return '#FFFFFF';
  const [r, g, b] = rgbStr.split(',').map((n) => parseInt(n.trim(), 10) / 255);
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.45 ? '#0F172A' : '#FFFFFF';
}

export function applyInstitutionalColors(colors?: ColorInstitucion[] | null) {
  if (typeof document === 'undefined') return;
  const colorData = colors && colors.length > 0 ? colors[0] : null;
  const primario = colorData?.color_primario || '#345FFD';
  const secundario = colorData?.color_secundario || '#E45E18';
  const terciario = colorData?.color_terciario || '#000000';

  const root = document.documentElement;
  // Tokens de marca semánticos (motor de matices con color-mix en globals.css)
  root.style.setProperty('--brand-primary', primario);
  root.style.setProperty('--brand-secondary', secundario);
  root.style.setProperty('--brand-tertiary', terciario);
  root.style.setProperty('--brand-on-primary', getContrastTextColor(primario));
  root.style.setProperty('--brand-on-secondary', getContrastTextColor(secundario));

  // Compatibilidad con variables previas
  root.style.setProperty('--color-primario', primario);
  root.style.setProperty('--color-secundario', secundario);
  root.style.setProperty('--color-terciario', terciario);

  const rgbPrimario = hexToRgb(primario);
  if (rgbPrimario) root.style.setProperty('--color-primario-rgb', rgbPrimario);

  const rgbSecundario = hexToRgb(secundario);
  if (rgbSecundario) root.style.setProperty('--color-secundario-rgb', rgbSecundario);

  const rgbTerciario = hexToRgb(terciario);
  if (rgbTerciario) root.style.setProperty('--color-terciario-rgb', rgbTerciario);
}

/**
 * Normaliza URLs de logos e imágenes institucionales de la API (maneja http/https, /storage y nombres sueltos).
 */
export function resolveInstitutionLogo(logoPath?: string | null): string | null {
  if (!logoPath) return null;
  const trimmed = logoPath.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
  if (trimmed.startsWith('/')) return `${API_BASE_URL}${trimmed}`;
  return `${API_BASE_URL}/storage/imagenes/instituciones/${trimmed}`;
}

export const DEFAULT_CARRERAS_AREA_6: CarreraEnriquecida[] = [
  {
    institucion_id: 21,
    carrera: 'ARQUITECTURA',
    nombre_simple: 'Arquitectura',
    tipo_gestion: 'SEMESTRAL',
    sede: 'Villa Esperanza',
    direccion: 'Av. Sucre Z. Villa Esperanza, Campus UPEA Bloque B Piso 3',
    telefono: '2115224',
    institucion_iniciales: 'ARQ',
    logoUrl: null,
    institucion_sobre_ins:
      '<p>Formación académica y científica en diseño arquitectónico, urbanismo sustentable, tecnología constructiva y preservación del patrimonio edificado.</p>',
    sobreInsResumen:
      'Formación académica y científica en diseño arquitectónico, urbanismo sustentable, tecnología constructiva y preservación del patrimonio edificado.',
    institucion_mision:
      '<p>Formar profesionales competentes en Arquitectura y Urbanismo con elevados valores éticos y compromiso social.</p>',
    institucion_vision:
      '<p>Ser una entidad académica de vanguardia, plural, democrática y referente nacional en arquitectura y urbanismo.</p>',
    institucion_objetivos:
      '<p>Desarrollar habilidades técnicas y tecnológicas para diseñar, planificar y construir espacios habitables sostenibles.</p>',
    institucion_historia: '',
    institucion_correo1: 'arquitectura@upea.bo',
    institucion_correo2: '',
    institucion_facebook: 'https://www.facebook.com/UPEAOficial',
    institucion_youtube: '',
    institucion_twitter: '',
    institucion_organigrama: '',
    institucion_api_google_map: '',
    colorinstitucion: {
      id_color: 16,
      color_primario: '#345FFD',
      color_secundario: '#E45E18',
      color_terciario: '#000000',
    },
  },
  {
    institucion_id: 18,
    carrera: 'ARTES PLÁSTICAS',
    nombre_simple: 'Artes Plásticas',
    tipo_gestion: 'ANUAL',
    sede: 'Villa Esperanza',
    direccion: 'Campus UPEA, Zona Villa Esperanza, El Alto - Bolivia',
    telefono: '22844177',
    institucion_iniciales: 'AP',
    logoUrl: null,
    institucion_sobre_ins:
      '<p>Formación profesional en creación plástica, escultura, pintura, grabado y arte contemporáneo con identidad cultural y proyección comunitaria.</p>',
    sobreInsResumen:
      'Formación profesional en creación plástica, escultura, pintura, grabado y arte contemporáneo con identidad cultural y proyección comunitaria.',
    institucion_mision:
      '<p>Formar artistas plásticos integrales con dominio técnico, sensibilidad estética y compromiso con la cultura boliviana.</p>',
    institucion_vision:
      '<p>Consolidarse como referente nacional en producción artística, investigación visual y difusión cultural.</p>',
    institucion_objetivos:
      '<p>Impulsar la creación artística, la investigación estética y la preservación de las expresiones visuales de la región.</p>',
    institucion_historia: '',
    institucion_correo1: 'artesplasticas@upea.bo',
    institucion_correo2: '',
    institucion_facebook: 'https://www.facebook.com/UPEAOficial',
    institucion_youtube: '',
    institucion_twitter: '',
    institucion_organigrama: '',
    institucion_api_google_map: '',
    colorinstitucion: {
      id_color: 18,
      color_primario: '#8B2635',
      color_secundario: '#D97706',
      color_terciario: '#1C1917',
    },
  },
];

export interface CarreraDetalleCompleto {
  descripcion: DescripcionInstitucion;
  autoridad: Autoridad[];
  portada: Portada[];
  linksExternos: LinkExterno[];
  logoUrl: string | null;
}

export const areaApi = {
  async getCarreraLinks(institucionId: number | string): Promise<LinkExterno[]> {
    try {
      const data = await apiClient.fetch<{ linksExternoInterno?: LinkExterno[] }>(
        `/institucion/${institucionId}/recursos`,
        { next: { revalidate: 300 } } as RequestInit
      );
      return Array.isArray(data?.linksExternoInterno)
        ? data.linksExternoInterno.filter((l) => l.estado === 1)
        : [];
    } catch {
      return [];
    }
  },

  async getCarreraDetalle(institucionId: number | string): Promise<CarreraDetalleCompleto | null> {
    const idNum = Number(institucionId);
    try {
      const [principalRes, contenidoRes, recursosRes] = await Promise.allSettled([
        apiClient.fetch<{ Descripcion?: DescripcionInstitucion }>(
          `/institucionesPrincipal/${institucionId}`,
          { next: { revalidate: 300 } } as RequestInit
        ),
        apiClient.fetch<{ autoridad?: Autoridad[]; portada?: Portada[] }>(
          `/institucion/${institucionId}/contenido`,
          { next: { revalidate: 300 } } as RequestInit
        ),
        apiClient.fetch<{ linksExternoInterno?: LinkExterno[] }>(
          `/institucion/${institucionId}/recursos`,
          { next: { revalidate: 300 } } as RequestInit
        ),
      ]);

      const desc =
        principalRes.status === 'fulfilled' && principalRes.value?.Descripcion
          ? principalRes.value.Descripcion
          : null;

      if (!desc) {
        const fallback = DEFAULT_CARRERAS_AREA_6.find((c) => c.institucion_id === idNum);
        if (!fallback) return null;
        return {
          descripcion: {
            ...DEFAULT_INSTITUCION,
            institucion_id: fallback.institucion_id,
            institucion_nombre: fallback.carrera,
            institucion_iniciales: fallback.institucion_iniciales,
            institucion_nombre_iniciales: fallback.nombre_simple,
            institucion_sobre_ins: fallback.institucion_sobre_ins,
            institucion_mision: fallback.institucion_mision,
            institucion_vision: fallback.institucion_vision,
            institucion_objetivos: fallback.institucion_objetivos,
            institucion_historia: fallback.institucion_historia,
            institucion_direccion: fallback.direccion,
            institucion_correo1: fallback.institucion_correo1,
            institucion_facebook: fallback.institucion_facebook,
            colorinstitucion: fallback.colorinstitucion ? [fallback.colorinstitucion] : DEFAULT_INSTITUCION.colorinstitucion,
          },
          autoridad: [],
          portada: DEFAULT_PORTADAS,
          linksExternos: [],
          logoUrl: fallback.logoUrl,
        };
      }

      const contenido =
        contenidoRes.status === 'fulfilled' ? contenidoRes.value : { autoridad: [], portada: [] };
      const recursos =
        recursosRes.status === 'fulfilled' ? recursosRes.value : { linksExternoInterno: [] };

      return {
        descripcion: desc,
        autoridad: Array.isArray(contenido?.autoridad) ? contenido.autoridad : [],
        portada: Array.isArray(contenido?.portada) ? contenido.portada : [],
        linksExternos: Array.isArray(recursos?.linksExternoInterno)
          ? recursos.linksExternoInterno.filter((l) => l.estado === 1)
          : [],
        logoUrl: resolveInstitutionLogo(desc.institucion_logo),
      };
    } catch {
      return null;
    }
  },

  async getCarrerasDelArea(areaId: number = AREA_ID): Promise<CarreraEnriquecida[]> {
    try {
      const raw = await apiClient.fetch<AreaItem[] | { area?: AreaItem[]; data?: AreaItem[] }>(
        '/public/area/carreras',
        { next: { revalidate: 300 } } as RequestInit & { next?: { revalidate?: number } }
      );

      const list: AreaItem[] = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.area)
          ? raw.area
          : Array.isArray(raw?.data)
            ? raw.data
            : [];

      const areaObj = list.find((a) => Number(a.id_area) === Number(areaId));
      if (!areaObj || !Array.isArray(areaObj.carreras)) {
        return DEFAULT_CARRERAS_AREA_6;
      }

      const mainInstId = Number(apiClient.institucionId);
      const activas = areaObj.carreras.filter(
        (c) =>
          (c.estado || '').toUpperCase() === 'A' &&
          Number(c.institucion_id) !== mainInstId
      );

      if (activas.length === 0) {
        return DEFAULT_CARRERAS_AREA_6;
      }

      const settled = await Promise.allSettled(
        activas.map((c) =>
          apiClient.fetch<{ Descripcion?: DescripcionInstitucion }>(
            `/institucionesPrincipal/${c.institucion_id}`,
            { next: { revalidate: 300 } } as RequestInit & { next?: { revalidate?: number } }
          )
        )
      );

      return activas.map((base, idx) => {
        const result = settled[idx];
        const desc =
          result.status === 'fulfilled' && result.value?.Descripcion
            ? result.value.Descripcion
            : null;

        const rawSobre = desc?.institucion_sobre_ins || desc?.institucion_objetivos || '';
        const plainResumen = utils.stripHtml(rawSobre);
        const rawLogo = desc?.institucion_logo || base.institucion_logo || base.logo || null;
        const initials =
          desc?.institucion_iniciales ||
          (base.nombre_simple || base.carrera || 'CA')
            .split(/\s+/)
            .filter(Boolean)
            .map((w) => w[0])
            .join('')
            .slice(0, 3)
            .toUpperCase();

        return {
          institucion_id: base.institucion_id,
          carrera: base.carrera || desc?.institucion_nombre || 'Carrera',
          nombre_simple: base.nombre_simple || base.carrera || desc?.institucion_nombre || '',
          tipo_gestion: base.tipo_gestion || 'SEMESTRAL',
          sede: base.sede || 'Villa Esperanza',
          direccion: desc?.institucion_direccion || base.direccion || '',
          telefono: String(
            desc?.institucion_telefono1 || desc?.institucion_celular1 || base.telefono || ''
          ),
          institucion_iniciales: initials,
          logoUrl: resolveInstitutionLogo(rawLogo),
          institucion_sobre_ins: desc?.institucion_sobre_ins || '',
          sobreInsResumen: plainResumen,
          institucion_mision: desc?.institucion_mision || '',
          institucion_vision: desc?.institucion_vision || '',
          institucion_objetivos: desc?.institucion_objetivos || '',
          institucion_historia: desc?.institucion_historia || '',
          institucion_correo1: desc?.institucion_correo1 || '',
          institucion_correo2: desc?.institucion_correo2 || '',
          institucion_facebook: desc?.institucion_facebook || '',
          institucion_youtube: desc?.institucion_youtube || '',
          institucion_twitter: desc?.institucion_twitter || '',
          institucion_organigrama: desc?.institucion_organigrama || '',
          institucion_api_google_map: desc?.institucion_api_google_map || '',
          colorinstitucion: desc?.colorinstitucion?.[0] || null,
        };
      });
    } catch {
      return DEFAULT_CARRERAS_AREA_6;
    }
  },
};

export const utils = {
  buildImageUrl: apiClient.buildImageUrl.bind(apiClient),
  resolveInstitutionLogo,
  applyInstitutionalColors,
  hexToRgb,
  
  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('es-BO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  },

  stripHtml(html: string): string {
    if (!html) return '';
    return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  },
};

// ============================================
// EXPORT POR DEFECTO (opcional)
// ============================================

export const api = {
  institution: institutionApi,
  area: areaApi,
  content: contentApi,
  resources: resourcesApi,
  events: eventsApi,
  utils,
  serverStatus,
};
