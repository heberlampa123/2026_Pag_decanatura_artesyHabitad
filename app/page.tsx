import Hero from '@/components/hero';
import Team from '@/components/team';
import About from '@/components/about';
import CarrerasSection from '@/components/carreras-section';
import Gallery from '@/components/gallery';
import { HeroVariantId } from '@/components/hero/types';

interface HomeProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const heroParam = typeof params?.hero === 'string' ? Number(params.hero) : NaN;
  const initialVariant: HeroVariantId =
    heroParam === 1 || heroParam === 2 || heroParam === 3
      ? heroParam
      : // Elección aleatoria intencional: se ejecuta una sola vez por petición en el servidor
        // (Server Component), por lo que no hay re-renderizados ni errores de hidratación.
        // eslint-disable-next-line react-hooks/purity
        ((Math.floor(Math.random() * 3) + 1) as HeroVariantId);

  return (
    <>
      <section id="hero">
        <Hero initialVariant={initialVariant} />
      </section>

      <section id="autoridades">
        <Team />
      </section>

      <section id="about">
        <About />
      </section>

      <CarrerasSection mode="summary" />

      <section id="projects">
        <Gallery />
      </section>
    </>
  );
}
