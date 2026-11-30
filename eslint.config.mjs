import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

/**
 * Configuración de ESLint para Next.js 16 (formato "flat config").
 * - core-web-vitals: reglas de React, hooks, accesibilidad y rendimiento de Next.js.
 * - typescript: reglas recomendadas para código TypeScript.
 */
export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'node_modules/**',
    'next-env.d.ts',
  ]),
]);
