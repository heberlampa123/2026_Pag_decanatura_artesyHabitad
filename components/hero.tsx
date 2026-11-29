'use client';

import { useEffect, useState, useRef, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { api, utils, Portada, DescripcionInstitucion, applyInstitutionalColors } from '@/lib/api';
import { HeroCaption, HeroSharedProps, HeroVariantId } from './hero/types';
import HeroVariant1 from './hero/hero-variant-1';
import HeroVariant2 from './hero/hero-variant-2';
import HeroVariant3 from './hero/hero-variant-3';

const SLIDE_DURATION = 6500;

const FALLBACK_PORTADAS: Portada[] = [
  {
    portada_id: 1,
    portada_imagen: '/green-building.jpg',
    portada_titulo: 'Diseño, Espacio y Sostenibilidad',
    portada_subtitulo: 'Facultad de Arquitectura, Artes, Diseño y Urbanismo',
  },
  {
    portada_id: 2,
    portada_imagen: '/transit-hub.jpg',
    portada_titulo: 'Formación Científica y Proyección Social',
    portada_subtitulo: 'Universidad Pública de El Alto',
  },
];

const PLACEHOLDER_CAPTION_RE = /^(\d+|portada\s*\d*|por\d*|banner\s*\d*|imagen\s*\d*|foto\s*\d*|sin\s*t[ií]tulo|test|prueba|ejemplo|asdasd|qwerty)$/i;

function getValidCaption(portada?: Portada): HeroCaption | null {
  if (!portada) return null;
  const rawTitle = (portada.portada_titulo || '').trim();
  const rawSubtitle = (portada.portada_subtitulo || '').trim();

  const titleIsValid = rawTitle.length > 0 && !PLACEHOLDER_CAPTION_RE.test(rawTitle);
  const subtitleIsValid =
    rawSubtitle.length > 0 &&
    !PLACEHOLDER_CAPTION_RE.test(rawSubtitle) &&
    rawSubtitle.toLowerCase() !== rawTitle.toLowerCase();

  if (titleIsValid) {
    return {
      title: rawTitle,
      subtitle: subtitleIsValid ? rawSubtitle : undefined,
    };
  }

  if (subtitleIsValid) {
    return { title: rawSubtitle };
  }

  return null;
}

function HeroSearchParamSync({
  initialVariant,
  onVariantChange,
}: {
  initialVariant: HeroVariantId;
  onVariantChange: (v: HeroVariantId) => void;
}) {
  const searchParams = useSearchParams();
  const heroParam = searchParams.get('hero');

  useEffect(() => {
    const parsed = heroParam ? Number(heroParam) : NaN;
    if (parsed === 1 || parsed === 2 || parsed === 3) {
      onVariantChange(parsed);
    } else {
      onVariantChange(initialVariant);
    }
  }, [heroParam, initialVariant, onVariantChange]);

  return null;
}

export interface HeroSectionProps {
  initialVariant?: HeroVariantId;
}

export function HeroSection({ initialVariant = 1 }: HeroSectionProps) {
  const [variant, setVariant] = useState<HeroVariantId>(initialVariant);
  const [institucion, setInstitucion] = useState<DescripcionInstitucion | null>(null);
  const [portadas, setPortadas] = useState<Portada[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [progressKey, setProgressKey] = useState(0);

  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let isMounted = true;

    const cargarDatos = async () => {
      try {
        const [instData, contentData] = await Promise.all([
          api.institution.getCurrentPrincipal(),
          api.content.getAll(),
        ]);

        if (isMounted) {
          setInstitucion(instData);
          if (instData?.colorinstitucion) {
            applyInstitutionalColors(instData.colorinstitucion);
          }
          const portadasList =
            contentData.portada && contentData.portada.length > 0
              ? contentData.portada
              : FALLBACK_PORTADAS;
          setPortadas(portadasList);
        }
      } catch (error) {
        console.error('Error cargando portada y datos institucionales:', error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    cargarDatos();

    return () => {
      isMounted = false;
    };
  }, []);

  const nextSlide = useCallback(() => {
    if (portadas.length <= 1) return;
    setCurrentSlide((prev) => (prev + 1) % portadas.length);
    setProgressKey((prev) => prev + 1);
  }, [portadas.length]);

  const prevSlide = useCallback(() => {
    if (portadas.length <= 1) return;
    setCurrentSlide((prev) => (prev - 1 + portadas.length) % portadas.length);
    setProgressKey((prev) => prev + 1);
  }, [portadas.length]);

  const goToSlide = useCallback((idx: number) => {
    setCurrentSlide(idx);
    setProgressKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (portadas.length <= 1 || isPaused) return;

    const timer = setTimeout(() => {
      nextSlide();
    }, SLIDE_DURATION);

    return () => clearTimeout(timer);
  }, [currentSlide, isPaused, portadas.length, nextSlide]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    if (!heroRef.current) return;
    const { width, height, left, top } = heroRef.current.getBoundingClientRect();
    const x = ((e.clientX - left) / width - 0.5) * 16;
    const y = ((e.clientY - top) / height - 0.5) * 16;
    setMousePos({ x, y });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setMousePos({ x: 0, y: 0 });
    setIsPaused(false);
  }, []);

  const getPortadaUrl = useCallback((portada?: Portada) => {
    if (!portada?.portada_imagen) return '/bridge.jpg';
    return utils.buildImageUrl(portada.portada_imagen);
  }, []);

  const logoUrl = institucion?.institucion_logo
    ? utils.buildImageUrl(institucion.institucion_logo)
    : null;

  const title = institucion?.institucion_nombre || 'Área de Ciencias y Artes del Hábitat';
  const description = institucion?.institucion_sobre_ins
    ? utils.stripHtml(institucion.institucion_sobre_ins)
    : 'Formación universitaria de vanguardia en diseño del hábitat, urbanismo sustentable, tecnología constructiva y patrimonio edificado con compromiso social.';

  const caption = getValidCaption(portadas[currentSlide]);

  const sharedProps: HeroSharedProps = {
    institucion,
    portadas,
    currentSlide,
    loading,
    isPaused,
    progressKey,
    slideDuration: SLIDE_DURATION,
    mousePos,
    logoUrl,
    title,
    description,
    caption,
    getPortadaUrl,
    nextSlide,
    prevSlide,
    goToSlide,
    setIsPaused,
    onMouseMove: handleMouseMove,
    onMouseLeave: handleMouseLeave,
    heroRef,
  };

  return (
    <>
      <Suspense fallback={null}>
        <HeroSearchParamSync
          initialVariant={initialVariant}
          onVariantChange={setVariant}
        />
      </Suspense>

      {variant === 1 && <HeroVariant1 {...sharedProps} />}
      {variant === 2 && <HeroVariant2 {...sharedProps} />}
      {variant === 3 && <HeroVariant3 {...sharedProps} />}
    </>
  );
}

export default HeroSection;
