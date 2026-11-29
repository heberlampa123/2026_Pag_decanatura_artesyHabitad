import DOMPurify from 'isomorphic-dompurify';

/**
 * Sanitiza contenido HTML proveniente de APIs remotas para prevenir XSS.
 * Permite etiquetas seguras de formateo (p, b, i, ul, li, h1-h6, a, span)
 * y elimina scripts, iframes no autorizados y atributos de eventos (onclick, onerror, etc.).
 */
export function sanitizeHtml(dirtyHtml: string | null | undefined): string {
  if (!dirtyHtml) return '';

  return DOMPurify.sanitize(dirtyHtml, {
    ALLOWED_TAGS: [
      'b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'span', 'div', 'blockquote',
      'table', 'thead', 'tbody', 'tr', 'th', 'td', 'hr', 'sub', 'sup'
    ],
    ALLOWED_ATTR: ['href', 'target', 'rel', 'class', 'style', 'title'],
  });
}

