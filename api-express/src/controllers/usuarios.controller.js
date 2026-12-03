import { leerDatos } from '../data/database.js';
import { ErrorApi } from '../middlewares/errores.js';

export async function listarUsuarios(req, res, next) {
  try {
    const datos = await leerDatos();
    const correo = String(req.query.correo || '').trim().toLowerCase();
    const codigo = String(req.query.codigo || '').trim().toLowerCase();
    const usuarios = datos.usuarios.filter(item => {
      const propioOAdmin = req.usuario.rol === 'admin' || Number(item.id) === Number(req.usuario.id);
      return propioOAdmin && (!correo || item.correo.toLowerCase() === correo) && (!codigo || item.codigo.toLowerCase() === codigo);
    }).map(({ password, ...publico }) => publico);
    res.json(usuarios);
  } catch (error) { next(error); }
}

export async function obtenerUsuario(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (req.usuario.rol !== 'admin' && Number(req.usuario.id) !== id) throw new ErrorApi(403, 'Solo puedes consultar tu propio perfil.');
    const usuario = (await leerDatos()).usuarios.find(item => item.id === id);
    if (!usuario) throw new ErrorApi(404, 'Usuario no encontrado.');
    const { password, ...publico } = usuario;
    res.json(publico);
  } catch (error) { next(error); }
}
