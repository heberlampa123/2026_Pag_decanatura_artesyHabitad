'use client';

import { useEffect } from 'react';
import { ThemeProvider } from './theme-provider';
import { api, applyInstitutionalColors } from '@/lib/api';

export function ThemeBrandProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    let isMounted = true;

    const loadBrandColors = async () => {
      try {
        const data = await api.institution.getCurrentPrincipal();
        if (isMounted) {
          applyInstitutionalColors(data?.colorinstitucion);
        }
      } catch {
        // Si falla la red/502, aplica los fallbacks seguros definidos en lib/api.ts
        if (isMounted) {
          applyInstitutionalColors(null);
        }
      }
    };

    loadBrandColors();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange={false}
    >
      {children}
    </ThemeProvider>
  );
}

