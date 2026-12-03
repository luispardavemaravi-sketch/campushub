import { reservasPorEstado, ocupacionPorCancha } from '../../../core-js/estadisticas.js';
import { leerDatos } from '../data/database.js';

export async function obtenerEstadisticas(req, res, next) {
  try {
    const { canchas, reservas } = await leerDatos();
    const activas = reservas.filter(item => ['pendiente', 'aprobada', 'rechazada'].includes(item.estado));
    const porCancha = ocupacionPorCancha(activas);
    res.json({ totalesPorEstado: reservasPorEstado(activas), porCancha: canchas.map(cancha => ({ id: cancha.id, nombre: cancha.nombre, totalReservas: porCancha.get(String(cancha.id)) || 0 })) });
  } catch (error) { next(error); }
}
