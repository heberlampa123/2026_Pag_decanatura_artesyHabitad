import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import CarreraDetalleView from '@/components/carrera-detalle-view';

interface CarreraDetallePageProps {
  params: Promise<{ id: string }>;
}

export default async function CarreraDetallePage({ params }: CarreraDetallePageProps) {
  const { id } = await params;
  const detalle = await api.area.getCarreraDetalle(id);

  if (!detalle) {
    notFound();
  }

  return <CarreraDetalleView data={detalle} />;
}

