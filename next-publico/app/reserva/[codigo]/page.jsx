import EstadoReserva from '../EstadoReserva.jsx';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { codigo } = await params;
  return {
    title: `Reserva ${codigo} | SportHub`,
    description: `Consulta pública del estado de la reserva ${codigo}.`
  };
}

export default async function ReservaPorCodigo({ params }) {
  const { codigo } = await params;
  return <EstadoReserva codigo={codigo} notFoundOnMissing />;
}
