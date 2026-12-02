import Link from 'next/link';
import EstadoReserva from './EstadoReserva.jsx';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Consultar reserva | SportHub',
  description: 'Consulta el estado público de una reserva SportHub.'
};

export default async function Consulta({ searchParams }) {
  const { codigo = '' } = await searchParams;
  if (codigo) return <EstadoReserva codigo={codigo} />;

  return (
    <main>
      <Link href="/">← Inicio</Link>
      <p className="eyebrow">CONSULTA PÚBLICA</p>
      <h1>Estado de reserva</h1>
      <form action="/reserva" method="GET">
        <label>Código<input name="codigo" placeholder="RES-0001" required /></label>
        <button>Consultar</button>
      </form>
    </main>
  );
}
