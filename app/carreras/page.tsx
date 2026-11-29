import PageHero from '@/components/page-hero';
import CarrerasSection from '@/components/carreras-section';

export default function CarrerasPage() {
  return (
    <>
      <PageHero
        title="Carreras Asociadas"
        breadcrumb="Carreras"
        colors={{
          primario: '#345FFD',
          secundario: '#E45E18',
          terciario: '#000000',
        }}
      />
      <CarrerasSection mode="full" />
    </>
  );
}
