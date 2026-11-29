'use client';

import { useState, useEffect } from 'react';
import { AlertTriangle, RefreshCw, X, Server } from 'lucide-react';
import { serverStatus, ServerStatus, api } from '@/lib/api';

export default function ServerStatusBanner() {
  const [status, setStatus] = useState<ServerStatus>({ isError: false });
  const [dismissed, setDismissed] = useState(false);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    // Suscribirse a cambios de estado del servidor
    const unsubscribe = serverStatus.subscribe((newStatus) => {
      setStatus(newStatus);
      if (newStatus.isError) {
        setDismissed(false); // Reactivar si vuelve a fallar
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const handleRetry = async () => {
    setRetrying(true);
    try {
      await api.institution.getCurrentPrincipal();
    } catch (err) {
      console.warn('Reintento de conexión fallido:', err);
    } finally {
      setTimeout(() => setRetrying(false), 600);
    }
  };

  if (!status.isError || dismissed) {
    return null;
  }

  const errorCode = status.statusCode || 502;

  return (
    <aside
      role="alert"
      aria-live="polite"
      className="relative z-50 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-stone-950 border-b border-amber-600/30 shadow-md py-3 px-4 sm:px-6"
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 text-xs sm:text-sm">
        
        {/* Detalle y explicación del error */}
        <div className="flex items-start gap-3 flex-1">
          <div className="p-1.5 rounded-md bg-stone-950/15 shrink-0 mt-0.5">
            <AlertTriangle className="w-4 h-4 text-stone-950" />
          </div>

          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-extrabold uppercase tracking-wider text-[11px] bg-stone-950 text-amber-300 px-2 py-0.5 rounded">
                Servidor Central: Error {errorCode}
              </span>
              <span className="font-bold text-stone-950">
                Aviso de Mantenimiento del Sistema
              </span>
            </div>

            <p className="text-stone-900 leading-snug">
              El microservicio de datos institucional (<code>apiadministrador.upea.bo</code>) se encuentra temporalmente fuera de línea. 
              El administrador del sistema lo restablecerá mañana. Mientras tanto, <strong>el portal opera con datos institucionales de contingencia</strong> para que puedas navegarlo y revisarlo con normalidad.
            </p>
          </div>
        </div>

        {/* Acciones de reintento y cierre */}
        <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
          <button
            onClick={handleRetry}
            disabled={retrying}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-950 text-white hover:bg-stone-850 font-semibold text-xs transition-colors shadow-sm disabled:opacity-60"
            title="Verificar si el servidor ya fue levantado"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${retrying ? 'animate-spin' : ''}`} />
            <span>{retrying ? 'Comprobando...' : 'Reintentar'}</span>
          </button>

          <button
            onClick={() => setDismissed(true)}
            className="p-1.5 rounded-lg hover:bg-stone-950/10 text-stone-950 transition-colors"
            aria-label="Ocultar aviso de servidor temporalmente"
            title="Ocultar aviso"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

      </div>
    </aside>
  );
}

