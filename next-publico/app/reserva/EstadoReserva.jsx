import Link from 'next/link';
import { notFound } from 'next/navigation';

const API = process.env.API_URL || 'http://localhost:3000';

export default async function EstadoReserva({ codigo, notFoundOnMissing = false }) {
  let reserva = null;
  try {
    const response = await fetch(
      `${API}/reservas/publicas?codigo=${encodeURIComponent(codigo)}`,
      { cache: 'no-store' }
    );
    if (response.ok) reserva = (await response.json())[0] || null;
  } catch {
    // La vista conserva un mensaje legible cuando el API no está disponible.
  }
  if (!reserva && notFoundOnMissing) notFound();

  return (
    <main>
      <Link href="/">← Inicio</Link>
      <p className="eyebrow">CONSULTA PÚBLICA · SSR</p>
      <h1>Estado de reserva</h1>
      <p>Código consultado: <strong>{codigo}</strong></p>
      {reserva ? (
        <article className="result">
          <h2>{reserva.codigo}</h2>
          <p>Estado: <strong>{reserva.estado}</strong></p>
          <p>{reserva.fecha} · {reserva.horaInicio}–{reserva.horaFin}</p>
        </article>
      ) : (
        <p className="notice">No encontramos una reserva con el código {codigo}.</p>
      )}
    </main>
  );
}
