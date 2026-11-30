# Portal Web — Decanatura del Área de Ciencias y Artes del Hábitat (UPEA)

Portal institucional oficial de la **Decanatura del Área de Ciencias y Artes del Hábitat** de la Universidad Pública de El Alto (**`id_area: 6`**, **`institucion_id: 63`**), desarrollado con **Next.js 16 (App Router)**, **React 19**, **TypeScript** y **Tailwind CSS v4**.

---

## 1. Tecnologías Principales

- **Framework:** Next.js 16 (App Router + Turbopack)
- **Lenguaje:** TypeScript
- **Estilos y Temas:** Tailwind CSS v4 + `next-themes` (Modo Claro y Modo Oscuro)
- **Iconografía:** `lucide-react`
- **Sanitización HTML:** `isomorphic-dompurify` (`lib/sanitize.ts`)

---

## 2. Instalación y Configuración

### Instalar dependencias

```bash
npm install
```

### Configurar variables de entorno

Copia el archivo de ejemplo y configura las variables para la Decanatura del Área:

```bash
cp .env.copy .env
```

Variables principales en `.env`:

- `NEXT_PUBLIC_API_BASE_URL=https://apiadministrador.upea.bo`
- `NEXT_PUBLIC_API_V2=https://apiadministrador.upea.bo/api/v2`
- `UPEA_API_TOKEN=` *(Token Bearer de la API. **Solo servidor**: no lleva el prefijo `NEXT_PUBLIC_`, por lo que nunca se envía al navegador)*
- `UPEA_API_ORIGIN=http://localhost:3000` *(Dominio autorizado por la API. En producción debe ser el dominio del portal, autorizado por el administrador de la API)*
- `NEXT_PUBLIC_INSTITUCION_ID=63` *(Decanatura Área de Ciencias y Artes del Hábitat)*

### Acceso a la API (proxy en el servidor)

Los componentes del navegador **no** llaman directamente a `apiadministrador.upea.bo`. Llaman a la ruta interna `/api/upea/...` (`app/api/upea/[...path]/route.ts`), y es el servidor de Next.js el que agrega el token (`lib/upea-upstream.ts`). Así:

- el token nunca aparece en el navegador (F12 → Network / Sources);
- las respuestas se guardan en caché (5 min en el servidor, 60 s en el navegador) y las peticiones repetidas se agrupan en una sola;
- el proxy solo permite los endpoints definidos en `ALLOWED_PATHS` (`lib/upea-upstream.ts`). Si se agrega una nueva llamada a la API, hay que añadir su ruta ahí.

---

## 3. Comandos Disponibles

```bash
# Servidor de desarrollo (http://localhost:3000)
npm run dev

# Verificación de tipos TypeScript
npx tsc --noEmit

# Compilación para producción
npm run build

# Ejecutar en modo producción
npm start

# Linter
npm run lint

# Auditoría de seguridad de dependencias
npm audit
```

---

## 4. Arquitectura y Módulos Clave

### Motor de Colores Dinámicos y Modo Claro / Oscuro
- Consume `Descripcion.colorinstitucion[0]` (`color_primario`, `color_secundario`, `color_terciario`) desde la API y los inyecta en `:root` mediante `applyInstitutionalColors` (`lib/api.ts`) y `ThemeBrandProvider` (`components/theme-brand-provider.tsx`).
- Genera matices automáticos con `color-mix(in srgb, ...)` en `app/globals.css` (`--brand-surface`, `--brand-surface-card`, `--brand-primary-soft`, `--brand-secondary-soft`, `--brand-border`, `--brand-ink`, `--brand-muted`) y calcula el contraste WCAG (`--brand-on-primary` / `--brand-on-secondary`) con `getContrastTextColor`.
- Selector de tema Sol/Luna (`components/theme-toggle.tsx`) integrado en el Navbar.

### Hero Dinámico con 3 Variantes Aleatorias
- Selección aleatoria en servidor en `app/page.tsx` (sin errores de hidratación) y soporte de prueba directa por URL:
  - `/?hero=1` — **Variante 1 (`hero-variant-1.tsx`):** Logo protagonista flotante + burbujas interactivas en `<canvas>` (`hero-reveal-bubbles.tsx`) que revelan la fotografía nítida con física de colisiones y ondas expansivas.
  - `/?hero=2` — **Variante 2 (`hero-variant-2.tsx`):** Split-screen editorial con tarjeta slider flotante.
  - `/?hero=3` — **Variante 3 (`hero-variant-3.tsx`):** Carrusel a pantalla completa con panel *glassmorphism* izquierdo y logo flotante en el costado derecho.

### Carreras Asociadas al Área (`/carreras` y `/carreras/[id]`)
- `areaApi.getCarrerasDelArea(6)` (`lib/api.ts`) consulta `/public/area/carreras`, filtra exclusivamente `id_area === 6`, estado activo (`estado === 'A'`) excluyendo la propia Decanatura (`institucion_id !== 63`), y enriquece cada carrera con `Promise.allSettled` usando `/institucionesPrincipal/{id}`.
- `resolveInstitutionLogo` normaliza URLs de `archivosminio.upea.bo` y rutas `/storage/imagenes/...`, con fallback automático a iniciales.
- Vista de detalle `/carreras/[id]` (`components/carrera-detalle-view.tsx`) con Hero de portada, bloque de Historia, acordeones interactivos (Misión, Visión, Objetivos), Autoridades, enlaces externos, organigrama y mapa embebido.

### Identidad, Organigrama y Contingencia 5xx
- Sección **Identidad** (`components/about.tsx`) con animación tipo ensamble/rompecabezas al scroll y visor integrado para `institucion_organigrama` (soporta PDF en `<iframe>` e imagen).
- Monitoreo de errores `502 / 5xx` (`ServerStatusBanner` en `components/server-status-banner.tsx`) con datos de respaldo en `lib/api.ts` para evitar pantallas en blanco ante caídas temporales del microservicio.
- Cabeceras de seguridad y CSP configuradas en `next.config.mjs`.

---

## 5. Estructura de Carpetas

```text
├── app/
│   ├── carreras/           # Listado y detalle (/carreras/[id]) de carreras del Área 6
│   ├── nosotros/           # Información institucional de la Decanatura
│   ├── convocatorias/      # Convocatorias, comunicados, avisos, cursos, etc.
│   ├── globals.css         # Tokens de marca, matices Light/Dark y animaciones
│   ├── layout.tsx          # Layout raíz con ThemeBrandProvider y Navbar/Footer
│   └── page.tsx            # Página de inicio (Hero aleatorio + secciones)
├── components/
│   ├── hero/               # Variantes 1, 2, 3, burbujas en canvas y piezas compartidas
│   ├── navbar.tsx          # Barra de navegación principal + ThemeToggle
│   ├── about.tsx           # Identidad institucional + visor de organigrama
│   ├── carreras-section.tsx# Tarjetas de carreras del Área 6
│   └── ...
└── lib/
    ├── api.ts              # Cliente HTTP, tipos, colores dinámicos y servicios del Área
    └── sanitize.ts         # Sanitización HTML con DOMPurify
```
