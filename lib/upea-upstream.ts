// lib/upea-upstream.ts
//
// Conexión con la API institucional (apiadministrador.upea.bo) DESDE EL SERVIDOR.
//
// El token se lee de UPEA_API_TOKEN, una variable SIN el prefijo NEXT_PUBLIC_.
// Next.js solo copia al JavaScript del navegador las variables NEXT_PUBLIC_*,
// así que en el navegador este valor siempre es `undefined`: el token nunca sale del servidor.
//
// La usan:
//   - app/api/upea/[...path]/route.ts → proxy para los componentes del navegador.
//   - lib/api.ts (cuando se ejecuta en el servidor, p. ej. /carreras/[id]).

const UPSTREAM_BASE = (
  process.env.NEXT_PUBLIC_API_V2 || 'https://apiadministrador.upea.bo/api/v2'
).replace(/\/+$/, '');

/** Tiempo (segundos) que el servidor reutiliza una respuesta antes de volver a pedirla. */
export const UPEA_DEFAULT_REVALIDATE = 300;

/**
 * Únicos endpoints que el proxy deja pasar. Así el proxy no se convierte en una
 * puerta abierta para usar nuestro token contra cualquier otra ruta de la API.
 * Si se agrega una nueva llamada en lib/api.ts, hay que añadir su patrón aquí.
 */
const ALLOWED_PATHS: RegExp[] = [
  /^institucionesPrincipal\/\d+$/,
  /^institucion\/\d+\/(contenido|recursos|gacetaEventos)$/,
  /^public\/area\/carreras$/,
];

export function isAllowedUpeaPath(path: string): boolean {
  return ALLOWED_PATHS.some((pattern) => pattern.test(path));
}

export function isUpeaTokenConfigured(): boolean {
  return Boolean(process.env.UPEA_API_TOKEN);
}

/**
 * Hace la petición GET a la API agregando el token y el dominio autorizado.
 * @param path ruta relativa sin barra inicial, p. ej. "institucionesPrincipal/63"
 * @param revalidate segundos de caché en el servidor (0 = sin caché)
 */
export function fetchUpea(path: string, revalidate: number = UPEA_DEFAULT_REVALIDATE): Promise<Response> {
  const token = process.env.UPEA_API_TOKEN;
  // La API valida el dominio de origen. Debe ser un dominio autorizado por el administrador
  // de la API (en desarrollo: http://localhost:3000; en producción: el dominio del portal).
  const origin = process.env.UPEA_API_ORIGIN;

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (origin) {
    headers.Origin = origin;
    headers.Referer = `${origin.replace(/\/+$/, '')}/`;
  }

  return fetch(`${UPSTREAM_BASE}/${path}`, {
    headers,
    ...(revalidate > 0 ? { next: { revalidate } } : { cache: 'no-store' as const }),
  });
}
