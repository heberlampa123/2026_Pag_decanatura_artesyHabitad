'use client';

import { useEffect, useRef } from 'react';

interface Bubble {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  mass: number;
  colorType: 'primary' | 'secondary';
  flashUntil: number;
  pulseScale: number;
}

interface ImpactRipple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  color: string;
}

interface HeroRevealBubblesProps {
  imageUrl: string;
  className?: string;
}

/**
 * Capa de burbujas interactivas en <canvas> a 60fps con física elástica.
 * Cada burbuja actúa como una "ventana nítida" alineada 1:1 (object-cover)
 * con la fotografía de portada y dispara ondas expansivas + destello al chocar.
 */
export default function HeroRevealBubbles({
  imageUrl,
  className = '',
}: HeroRevealBubblesProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const bubblesRef = useRef<Bubble[]>([]);
  const ripplesRef = useRef<ImpactRipple[]>([]);
  const sizeRef = useRef({ w: 0, h: 0 });
  const colorsRef = useRef({ primary: '#345FFD', secondary: '#E45E18' });

  // Leer colores dinámicos reales desde las variables CSS del DOM
  useEffect(() => {
    const readColors = () => {
      const styles = getComputedStyle(document.documentElement);
      const primary =
        styles.getPropertyValue('--brand-primary').trim() || '#345FFD';
      const secondary =
        styles.getPropertyValue('--brand-secondary').trim() || '#E45E18';
      colorsRef.current = { primary, secondary };
    };

    readColors();

    const observer = new MutationObserver(readColors);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style', 'class'],
    });

    return () => observer.disconnect();
  }, []);

  // Cargar imagen de portada sin romper CORS
  useEffect(() => {
    if (!imageUrl) return;
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
    };
    img.src = imageUrl;
  }, [imageUrl]);

  // Inicializar burbujas, ResizeObserver y bucle requestAnimationFrame
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const initBubbles = (w: number, h: number) => {
      if (w <= 0 || h <= 0) return;
      const isMobile = w < 768;
      const count = isMobile ? 5 : 7;
      const minR = isMobile ? 40 : 70;
      const maxR = isMobile ? 80 : 145;

      const created: Bubble[] = [];
      for (let i = 0; i < count; i++) {
        const ratio = count > 1 ? i / (count - 1) : 0.5;
        const r = Math.round(minR + (maxR - minR) * ratio);
        const margin = r + 10;
        let x = margin + Math.random() * Math.max(20, w - margin * 2);
        let y = margin + Math.random() * Math.max(20, h - margin * 2);

        for (let attempt = 0; attempt < 30; attempt++) {
          const overlaps = created.some(
            (other) => Math.hypot(other.x - x, other.y - y) < other.r + r + 12
          );
          if (!overlaps) break;
          x = margin + Math.random() * Math.max(20, w - margin * 2);
          y = margin + Math.random() * Math.max(20, h - margin * 2);
        }

        const speed = isMobile ? 0.65 + Math.random() * 0.45 : 0.85 + Math.random() * 0.6;
        const angle = Math.random() * Math.PI * 2;
        created.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r,
          mass: r * r,
          colorType: i % 2 === 0 ? 'primary' : 'secondary',
          flashUntil: 0,
          pulseScale: 1,
        });
      }
      bubblesRef.current = created;
    };

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const prev = sizeRef.current;
      sizeRef.current = { w, h };

      if (bubblesRef.current.length === 0 || Math.abs(prev.w - w) > 150) {
        initBubbles(w, h);
      } else {
        bubblesRef.current.forEach((b) => {
          b.x = Math.min(Math.max(b.r, b.x), Math.max(b.r, w - b.r));
          b.y = Math.min(Math.max(b.r, b.y), Math.max(b.r, h - b.r));
        });
      }
    };

    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    let rafId = 0;
    let lastTime = performance.now();

    const spawnRipple = (x: number, y: number, baseR: number, color: string) => {
      if (ripplesRef.current.length > 16) {
        ripplesRef.current.shift();
      }
      ripplesRef.current.push({
        x,
        y,
        r: Math.max(12, baseR * 0.25),
        maxR: Math.max(48, baseR * 0.95),
        alpha: 0.78,
        color,
      });
    };

    const stepPhysics = (dtFactor: number, now: number) => {
      const { w, h } = sizeRef.current;
      const bubbles = bubblesRef.current;
      const { primary, secondary } = colorsRef.current;

      // 1. Mover y rebotar en los 4 bordes
      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];
        b.x += b.vx * dtFactor;
        b.y += b.vy * dtFactor;
        // Retorno elástico suave del pulso
        b.pulseScale += (1 - b.pulseScale) * 0.14 * dtFactor;

        const accent = b.colorType === 'primary' ? primary : secondary;

        if (b.x - b.r < 0) {
          b.x = b.r;
          b.vx = Math.abs(b.vx);
          b.flashUntil = now + 300;
          b.pulseScale = 1.05;
          spawnRipple(2, b.y, b.r * 0.5, accent);
        } else if (b.x + b.r > w) {
          b.x = w - b.r;
          b.vx = -Math.abs(b.vx);
          b.flashUntil = now + 300;
          b.pulseScale = 1.05;
          spawnRipple(w - 2, b.y, b.r * 0.5, accent);
        }

        if (b.y - b.r < 0) {
          b.y = b.r;
          b.vy = Math.abs(b.vy);
          b.flashUntil = now + 300;
          b.pulseScale = 1.05;
          spawnRipple(b.x, 2, b.r * 0.5, accent);
        } else if (b.y + b.r > h) {
          b.y = h - b.r;
          b.vy = -Math.abs(b.vy);
          b.flashUntil = now + 300;
          b.pulseScale = 1.05;
          spawnRipple(b.x, h - 2, b.r * 0.5, accent);
        }
      }

      // 2. Colisiones elásticas círculo-círculo con separación y ripple en el punto de impacto
      for (let i = 0; i < bubbles.length; i++) {
        for (let j = i + 1; j < bubbles.length; j++) {
          const a = bubbles[i];
          const b = bubbles[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minDist = a.r + b.r;

          if (dist > 0 && dist < minDist) {
            const nx = dx / dist;
            const ny = dy / dist;

            // Separación posicional para que nunca se queden pegadas
            const overlap = minDist - dist;
            const totalMass = a.mass + b.mass;
            a.x -= nx * overlap * (b.mass / totalMass);
            a.y -= ny * overlap * (b.mass / totalMass);
            b.x += nx * overlap * (a.mass / totalMass);
            b.y += ny * overlap * (a.mass / totalMass);

            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const velAlongNormal = rvx * nx + rvy * ny;

            if (velAlongNormal < 0) {
              const impulse =
                (-2 * velAlongNormal) / (1 / a.mass + 1 / b.mass);

              a.vx -= (impulse / a.mass) * nx;
              a.vy -= (impulse / a.mass) * ny;
              b.vx += (impulse / b.mass) * nx;
              b.vy += (impulse / b.mass) * ny;

              // Efecto visual al chocar (~300ms destello + pulso + onda expansiva)
              a.flashUntil = now + 320;
              b.flashUntil = now + 320;
              a.pulseScale = 1.07;
              b.pulseScale = 1.07;

              const contactX = a.x + nx * a.r;
              const contactY = a.y + ny * a.r;
              const rippleColor = a.colorType === 'primary' ? primary : secondary;
              spawnRipple(contactX, contactY, Math.min(a.r, b.r), rippleColor);
            }
          }
        }
      }

      // 3. Actualizar ondas expansivas (ripples)
      const ripples = ripplesRef.current;
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 2.4 * dtFactor;
        rp.alpha -= 0.024 * dtFactor;
        if (rp.alpha <= 0 || rp.r >= rp.maxR) {
          ripples.splice(i, 1);
        }
      }
    };

    const draw = (now: number) => {
      const { w, h } = sizeRef.current;
      if (w <= 0 || h <= 0) return;

      ctx.clearRect(0, 0, w, h);

      const img = imgRef.current;
      const { primary, secondary } = colorsRef.current;
      const bubbles = bubblesRef.current;

      // Coordenadas object-cover para alinear la foto nítida 1:1
      let drawX = 0;
      let drawY = 0;
      let drawW = w;
      let drawH = h;
      const hasImage = Boolean(img && img.complete && img.naturalWidth > 0);

      if (hasImage && img) {
        const imgRatio = img.naturalWidth / img.naturalHeight;
        const canvasRatio = w / h;
        if (canvasRatio > imgRatio) {
          drawW = w;
          drawH = w / imgRatio;
          drawX = 0;
          drawY = (h - drawH) / 2;
        } else {
          drawH = h;
          drawW = h * imgRatio;
          drawX = (w - drawW) / 2;
          drawY = 0;
        }
      }

      // Dibujar burbujas
      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];
        const accent = b.colorType === 'primary' ? primary : secondary;
        const effectiveR = b.r * b.pulseScale;
        const isFlashing = now < b.flashUntil;

        // Sombra exterior
        ctx.save();
        ctx.beginPath();
        ctx.arc(b.x, b.y, effectiveR, 0, Math.PI * 2);
        ctx.shadowColor = isFlashing ? accent : 'rgba(0, 0, 0, 0.32)';
        ctx.shadowBlur = isFlashing ? 28 : 20;
        ctx.shadowOffsetY = 6;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
        ctx.fill();
        ctx.restore();

        // Ventana nítida hacia la fotografía real
        if (hasImage && img) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(b.x, b.y, effectiveR, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(img, drawX, drawY, drawW, drawH);

          const grad = ctx.createRadialGradient(
            b.x - effectiveR * 0.35,
            b.y - effectiveR * 0.35,
            effectiveR * 0.05,
            b.x,
            b.y,
            effectiveR
          );
          grad.addColorStop(0, isFlashing ? 'rgba(255, 255, 255, 0.36)' : 'rgba(255, 255, 255, 0.22)');
          grad.addColorStop(0.45, 'rgba(255, 255, 255, 0.03)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0.12)');
          ctx.fillStyle = grad;
          ctx.fillRect(b.x - effectiveR, b.y - effectiveR, effectiveR * 2, effectiveR * 2);
          ctx.restore();
        }

        // Borde luminoso (se intensifica durante ~300ms al chocar)
        ctx.save();
        ctx.beginPath();
        ctx.arc(b.x, b.y, effectiveR, 0, Math.PI * 2);
        ctx.lineWidth = isFlashing ? 3.5 : 2;
        ctx.strokeStyle = isFlashing ? '#FFFFFF' : accent;
        ctx.globalAlpha = isFlashing ? 0.95 : 0.85;
        ctx.stroke();

        // Segundo anillo de color cuando hay destello
        if (isFlashing) {
          ctx.beginPath();
          ctx.arc(b.x, b.y, effectiveR + 3, 0, Math.PI * 2);
          ctx.lineWidth = 2;
          ctx.strokeStyle = accent;
          ctx.globalAlpha = 0.75;
          ctx.stroke();
        }

        // Brillo especular fino superior izquierdo
        ctx.beginPath();
        ctx.arc(b.x, b.y, effectiveR - 4, Math.PI * 1.12, Math.PI * 1.55);
        ctx.lineWidth = 1.75;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.globalAlpha = 0.85;
        ctx.stroke();
        ctx.restore();
      }

      // Dibujar ondas expansivas (ripples) de colisión
      const ripples = ripplesRef.current;
      for (let i = 0; i < ripples.length; i++) {
        const rp = ripples[i];
        ctx.save();
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = rp.color;
        ctx.globalAlpha = Math.max(0, rp.alpha);
        ctx.stroke();
        ctx.restore();
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(32, now - lastTime);
      lastTime = now;
      const dtFactor = dt / 16.6667;

      stepPhysics(dtFactor, now);
      draw(now);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
