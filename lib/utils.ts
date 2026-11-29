import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Extrae y valida que una URL de mapa provenga legítimamente de Google Maps
 * antes de insertarla en un iframe (previene Clickjacking, XSS o inyección de scripts).
 */
export function extractSafeGoogleMapSrc(value?: string | null): string | null {
  if (!value) return null;
  let url = value.trim();

  // Si la API retorna el tag completo <iframe src="..." />
  const iframeMatch = url.match(/src=["']([^"']+)["']/i);
  if (iframeMatch) {
    url = iframeMatch[1];
  }

  try {
    const parsed = new URL(url);
    const validHostnames = ['www.google.com', 'maps.google.com', 'google.com'];
    if (parsed.protocol === 'https:' && validHostnames.includes(parsed.hostname)) {
      return url;
    }
  } catch {
    return null;
  }
  return null;
}

export function isValidGoogleMapUrl(url?: string | null): boolean {
  return extractSafeGoogleMapSrc(url) !== null;
}
