import { validarReserva } from '../../../core-js/validadores.js';
import { Reserva } from '../../../core-js/modelos.js';
import { leerDatos, guardarDatos } from '../data/database.js';
import { ErrorApi } from '../middlewares/errores.js';

export async function listarReservas(req, res, next) {
  try {
    const datos = await leerDatos();
    const usuarioId = req.usuario.rol === 'admin' ? req.query.usuarioId : req.usuario.id;
    const reservas = datos.reservas.filter(item => !usuarioId || Number(item.usuarioId) === Number(usuarioId));
    res.json(reservas);
  } catch (error) { next(error); }
}

export async function listarReservasPublicas(req, res, next) {
  try {
    const datos = await leerDatos();
    const codigo = String(req.query.codigo || '').trim().toUpperCase();
    const canchaId = req.query.canchaId ? Number(req.query.canchaId) : null;
    const reservas = datos.reservas.filter(item => {
      if (codigo) return item.codigo === codigo;
      return ['pendiente', 'aprobada'].includes(item.estado) && (!canchaId || Number(item.canchaId) === canchaId);
    });
    res.json(reservas.map(({ id, codigo: codigoReserva, canchaId: idCancha, fecha, horaInicio, horaFin, estado }) => ({
      id, codigo: codigoReserva, canchaId: idCancha, fecha, horaInicio, horaFin, estado
    })));
  } catch (error) { next(error); }
}

export async function obtenerReserva(req, res, next) {
  try {
    const reserva = (await leerDatos()).reservas.find(item => item.id === Number(req.params.id));
    if (!reserva) throw new ErrorApi(404, 'Reserva no encontrada.');
    if (req.usuario.rol !== 'admin' && Number(reserva.usuarioId) !== Number(req.usuario.id)) {
      throw new ErrorApi(403, 'Solo puedes consultar tus propias reservas.');
    }
    res.json(reserva);
  } catch (error) { next(error); }
}

function validarCruce(reserva, existentes, omitirId) {
  // Se ignora la reserva editada y solo bloquean horarios activos.
  const cruza = existentes.some(item => item.id !== omitirId && ['pendiente', 'aprobada'].includes(item.estado) && new Reserva(item).seCruzaCon(new Reserva(reserva)));
  if (cruza) throw new ErrorApi(409, 'Ese horario ya tiene una reserva pendiente o aprobada para esta cancha.');
}

export async function crearReserva(req, res, next) {
  try {
    const datos = await leerDatos();
    const nueva = { ...(req.body || {}), usuarioId: Number(req.usuario.id), canchaId: Number(req.body?.canchaId), estado: 'pendiente' };
    const errores = validarReserva(nueva);
    if (errores.length) throw new ErrorApi(400, 'Revisa los datos de la reserva.', errores);
    const cancha = datos.canchas.find(item => item.id === nueva.canchaId);
    if (!cancha) throw new ErrorApi(404, 'Cancha no encontrada.');
    if (cancha.estado !== 'disponible') throw new ErrorApi(409, 'La cancha no está disponible.');
    validarCruce(nueva, datos.reservas);
    const mayor = datos.reservas.reduce((max, item) => Math.max(max, Number(item.codigo?.match(/^RES-(\d+)$/)?.[1] || 0)), 0);
    const reserva = { ...nueva, id: Math.max(0, ...datos.reservas.map(item => Number(item.id) || 0)) + 1, codigo: `RES-${String(mayor + 1).padStart(4, '0')}`, creadoEn: new Date().toISOString() };
    datos.reservas.push(reserva);
    await guardarDatos(datos);
    res.status(201).json(reserva);
  } catch (error) { next(error); }
}

export async function cambiarEstadoReserva(req, res, next) {
  try {
    const { estado } = req.body || {};
    if (!['aprobada', 'rechazada', 'cancelada'].includes(estado)) throw new ErrorApi(400, 'El estado debe ser aprobada, rechazada o cancelada.', ['estado no válido.']);
    const datos = await leerDatos();
    const reserva = datos.reservas.find(item => item.id === Number(req.params.id));
    if (!reserva) throw new ErrorApi(404, 'Reserva no encontrada.');
    if (reserva.estado === 'cancelada') throw new ErrorApi(409, 'La reserva ya fue cancelada.');
    if (estado === 'aprobada') {
      validarCruce(reserva, datos.reservas, reserva.id);
      const cancha = datos.canchas.find(item => item.id === Number(reserva.canchaId));
      if (!cancha) throw new ErrorApi(404, 'Cancha no encontrada.');
      if (cancha.estado !== 'disponible') throw new ErrorApi(409, 'La cancha está en mantenimiento.');
    }
    if (typeof req.body.motivoEstado === 'string') reserva.motivoEstado = req.body.motivoEstado;
    reserva.estado = estado;
    if (estado === 'cancelada') {
      reserva.canceladaEn = req.body.canceladaEn || new Date().toISOString();
      if (typeof req.body.canceladaPor === 'string') reserva.canceladaPor = req.body.canceladaPor;
    }
    await guardarDatos(datos);
    res.json(reserva);
  } catch (error) { next(error); }
}

export async function cancelarReserva(req, res, next) {
  try {
    const datos = await leerDatos();
    const reserva = datos.reservas.find(item => item.id === Number(req.params.id));
    if (!reserva) throw new ErrorApi(404, 'Reserva no encontrada.');
    if (req.usuario.rol !== 'admin' && Number(reserva.usuarioId) !== Number(req.usuario.id)) throw new ErrorApi(403, 'Solo puedes cancelar tus propias reservas.');
    if (reserva.estado === 'cancelada') throw new ErrorApi(409, 'La reserva ya está cancelada.');
    Object.assign(reserva, { estado: 'cancelada', canceladaEn: new Date().toISOString() });
    await guardarDatos(datos);
    res.json(reserva);
  } catch (error) { next(error); }
}
