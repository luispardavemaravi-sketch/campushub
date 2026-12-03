import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

function Contador({ fecha }) {
  const destino = new Date(fecha).getTime();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!Number.isFinite(destino)) return undefined;
    const intervalo = window.setInterval(() => setTick(valor => valor + 1), 1000);
    return () => window.clearInterval(intervalo);
  }, [fecha, destino]);

  const restante = Number.isFinite(destino) ? Math.max(0, destino - Date.now()) : 0;
  const dias = Math.floor(restante / 86400000);
  const horas = Math.floor((restante % 86400000) / 3600000);
  const minutos = Math.floor((restante % 3600000) / 60000);
  const segundos = Math.floor((restante % 60000) / 1000);

  return (
    <div key={tick} className="countdown-values" aria-label="Tiempo restante hasta tu reserva">
      <strong>{dias}d</strong>
      <strong>{horas}h</strong>
      <strong>{minutos}m</strong>
      <strong>{segundos}s</strong>
    </div>
  );
}

export default function ResumenProximaReserva({
  reserva,
  cancha
}) {
  if (!reserva) {
    return (
      <section className="next-reservation empty-next">
        <div>
          <span className="eyebrow">MIS ACTIVIDADES</span>
          <h2>Aún no tienes una reserva próxima</h2>
          <p>Encuentra una cancha y organiza tu próximo partido.</p>
        </div>

        <Link className="btn btn-primary" to="/nueva-reserva">
          Reservar cancha
        </Link>
      </section>
    );
  }

  return (
    <section className="next-reservation">
      <div className="next-reservation-info">
        <span className="eyebrow">TU PRÓXIMA RESERVA</span>

        <h2>{cancha?.nombre || 'Cancha deportiva'}</h2>

        <p>
          {reserva.fecha} · {reserva.horaInicio} a {reserva.horaFin}
        </p>

        <span className={`status-badge status-${reserva.estado}`}>
          {reserva.estado}
        </span>
      </div>

      <div className="next-countdown">
        <span className="eyebrow">TIEMPO RESTANTE</span>

        <Contador fecha={`${reserva.fecha}T${reserva.horaInicio}:00`} />

        <small>{reserva.codigo}</small>
      </div>

      <Link to="/mis-reservas" className="next-detail-link">
        Ver mis reservas →
      </Link>
    </section>
  );
}
