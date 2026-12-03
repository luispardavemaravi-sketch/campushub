import { validarCancha } from '../../../core-js/validadores.js';
import { leerDatos, guardarDatos } from '../data/database.js';
import { ErrorApi } from '../middlewares/errores.js';

function normalizar(datos) {
  return {
    nombre: datos.nombre,
    complejo: datos.complejo,
    capacidad: Number(datos.capacidad),
    implementos: datos.implementos,
    estado: datos.estado
  };
}

export async function listarCanchas(req, res, next) {
  try {
    const { q = '', complejo = '' } = req.query;
    const texto = String(q).trim().toLocaleLowerCase('es');
    const sede = String(complejo).trim().toLocaleLowerCase('es');
    const datos = await leerDatos();
    // Los filtros opcionales mantienen una sola ruta para catálogo y búsquedas.
    res.json(datos.canchas.filter(cancha =>
      (!sede || cancha.complejo.toLocaleLowerCase('es') === sede) &&
      (!texto || `${cancha.nombre} ${cancha.complejo}`.toLocaleLowerCase('es').includes(texto))
    ));
  } catch (error) { next(error); }
}

export async function obtenerCancha(req, res, next) {
  try {
    const cancha = (await leerDatos()).canchas.find(item => item.id === Number(req.params.id));
    if (!cancha) throw new ErrorApi(404, 'Cancha no encontrada.');
    res.json(cancha);
  } catch (error) { next(error); }
}

export async function crearCancha(req, res, next) {
  try {
    const datosCancha = normalizar(req.body || {});
    const errores = validarCancha(datosCancha);
    if (errores.length) throw new ErrorApi(400, 'Revisa los datos de la cancha.', errores);
    const datos = await leerDatos();
    const nueva = { ...datosCancha, id: Math.max(0, ...datos.canchas.map(item => Number(item.id) || 0)) + 1 };
    datos.canchas.push(nueva);
    await guardarDatos(datos);
    res.status(201).json(nueva);
  } catch (error) { next(error); }
}

export async function actualizarCancha(req, res, next) {
  try {
    const datos = await leerDatos();
    const indice = datos.canchas.findIndex(item => item.id === Number(req.params.id));
    if (indice < 0) throw new ErrorApi(404, 'Cancha no encontrada.');
    const actualizada = { ...normalizar(req.body || {}), id: Number(req.params.id) };
    const errores = validarCancha(actualizada);
    if (errores.length) throw new ErrorApi(400, 'Revisa los datos de la cancha.', errores);
    datos.canchas[indice] = actualizada;
    await guardarDatos(datos);
    res.json(actualizada);
  } catch (error) { next(error); }
}

export async function eliminarCancha(req, res, next) {
  try {
    const datos = await leerDatos();
    const id = Number(req.params.id);
    const cancha = datos.canchas.find(item => item.id === id);
    if (!cancha) throw new ErrorApi(404, 'Cancha no encontrada.');
    if (datos.reservas.some(item => Number(item.canchaId) === id && ['pendiente', 'aprobada'].includes(item.estado))) {
      throw new ErrorApi(409, 'No se puede eliminar una cancha con reservas activas.');
    }
    datos.canchas = datos.canchas.filter(item => item.id !== id);
    await guardarDatos(datos);
    res.status(204).end();
  } catch (error) { next(error); }
}
