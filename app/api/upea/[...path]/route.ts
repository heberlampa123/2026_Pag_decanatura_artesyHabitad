// app/api/upea/[...path]/route.ts
//
// Proxy de solo lectura hacia la API institucional.
//   Navegador → GET /api/upea/institucionesPrincipal/63  (sin token)
//   Servidor  → GET https://apiadministrador.upea.bo/api/v2/institucionesPrincipal/63  (con token)
//
// Beneficios:
//   1. El token queda solo en el servidor (no aparece en F12 → Network ni en el JavaScript).
//   2. Caché: el servidor reutiliza las respuestas (UPEA_DEFAULT_REVALIDATE) y el navegador
//      las guarda 60 s, así que las peticiones repetidas ya no llegan a la API.

import { NextResponse } from 'next/server';
import { fetchUpea, isAllowedUpeaPath, isUpeaTokenConfigured } from '@/lib/upea-upstream';

function jsonError(status: number, message: string) {
  return NextResponse.json(
    { statusCode: status, message },
    { status, headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  const upstreamPath = path.join('/');

  if (!isAllowedUpeaPath(upstreamPath)) {
    return jsonError(404, 'Ruta no permitida por el proxy del portal.');
  }

  if (!isUpeaTokenConfigured()) {
    return jsonError(500, 'Falta configurar UPEA_API_TOKEN en el servidor del portal.');
  }

  let upstream: Response;
  try {
    upstream = await fetchUpea(upstreamPath);
  } catch {
    return jsonError(502, 'El servidor del portal no pudo conectarse con la API institucional.');
  }

  const body = await upstream.text();
  return new NextResponse(body, {
    status: upstream.status,
    headers: {
      'Content-Type': upstream.headers.get('content-type') ?? 'application/json; charset=utf-8',
      'Cache-Control': upstream.ok
        ? 'public, max-age=60, stale-while-revalidate=300'
        : 'no-store',
    },
  });
}
