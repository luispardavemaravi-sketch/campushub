import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import usePageTitle from '../hooks/usePageTitle.js';

import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';
import useReservas from '../hooks/useReservas.js';
import { useRequest } from 'alova/client';
import { alova } from '../services/alova.js';

import BadgeEstado from '../components/BadgeEstado.jsx';

function TarjetaReserva({ reserva, cancha, onCancelar }) {
  const fecha = new Date(`${reserva.fecha}T00:00:00`);

  return (
    <article className="reservation-card">
      <div className="reservation-date">
        <strong>{fecha.getDate()}</strong>
        <span>
          {fecha.toLocaleDateString('es-PE', { month: 'short' })}
        </span>
      </div>

      <div className="reservation-info">
        <span className="eyebrow">{reserva.codigo}</span>
        <h2>{cancha?.nombre || 'Cancha no disponible'}</h2>
        <p>
          {reserva.fecha} · {reserva.horaInicio} - {reserva.horaFin}
        </p>
        <small>{reserva.motivo}</small>
      </div>

      <BadgeEstado estado={reserva.estado} />
      {reserva.estado !== 'cancelada' && reserva.estado !== 'rechazada' && <button className="btn btn-outline-danger btn-sm" onClick={onCancelar}>Cancelar</button>}
    </article>
  );
}

export default function MisReservasPage() {

  usePageTitle('Mis reservas');

  const { usuario } = useAuth();
  const { canchas } = useData();
  const { datos: reservas, cargando, error, actualizar, cancelar } = useReservas(usuario.id);
  const resumen = useRequest(() => alova.Get(`/reservas?usuarioId=${usuario.id}`), { initialData: [] });
  const reservasResumen = Array.isArray(resumen.data) ? resumen.data : [];

  const [misReservas, setMisReservas] = useState([]);

  useEffect(() => {

    const resultado = [...reservas].sort((a, b) =>
        `${b.fecha}${b.horaInicio}`.localeCompare(
          `${a.fecha}${a.horaInicio}`
        )
      );

    setMisReservas(resultado);

  }, [reservas, usuario.id]);

  return (
    <>
      <section className="page-heading mb-4">
        <span className="eyebrow">PORTAL DEL ESTUDIANTE</span>
        <h1 className="section-title">Mis reservas</h1>

        <p className="muted">
          Consulta el historial y el estado de tus solicitudes.
        </p>
      </section>

      <div className="d-flex justify-content-end mb-4">
        <Link to="/nueva-reserva" className="btn btn-primary">
          + Nueva reserva
        </Link>
      </div>

      <div className="alert alert-light d-flex justify-content-between align-items-center">
        <span>Resumen: {Object.entries(reservasResumen.reduce((acc, r) => ({ ...acc, [r.estado]: (acc[r.estado] || 0) + 1 }), {})).map(([estado, total]) => `${estado}: ${total}`).join(' · ') || 'Sin reservas'}</span>
        <button className="btn btn-outline-primary btn-sm" onClick={() => { actualizar(); resumen.send(true); }}>Actualizar estados</button>
      </div>
      {resumen.error && <div className="alert alert-danger">No se pudo cargar el resumen: {String(resumen.error.message || resumen.error)}</div>}
      {cargando && <p role="status">Cargando reservas…</p>}
      {error && <div className="alert alert-danger">{error}</div>}
      {!cargando && misReservas.length > 0 ? (

        <div className="reservation-list">

          {misReservas.map(reserva => (
            <TarjetaReserva
              key={reserva.id}
              reserva={reserva}
              cancha={canchas.find(item =>
                Number(item.id) === Number(reserva.canchaId)
              )}
              onCancelar={() => cancelar(reserva.id)}
            />
          ))}

        </div>

      ) : !cargando && (

        <div className="empty-state">
          <span>▢</span>

          <h2>Aún no tienes reservas</h2>

          <p>
            Cuando registres una solicitud, aparecerá en esta sección.
          </p>

          <Link
            className="btn btn-primary"
            to="/nueva-reserva"
          >
            Crear mi primera reserva
          </Link>
        </div>

      )}
    </>
  );
}
