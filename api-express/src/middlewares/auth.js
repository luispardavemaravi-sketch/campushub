import jwt from 'jsonwebtoken';
import { ErrorApi } from './errores.js';

const secreto = process.env.JWT_SECRETO;

export function firmarToken(usuario) {
  if (!secreto) throw new Error('Falta configurar la variable JWT_SECRETO.');
  return jwt.sign({ id: usuario.id, rol: usuario.rol }, secreto, { expiresIn: '2h' });
}

// Se comprueba la firma y la vigencia antes de permitir operaciones privadas.
export function verificarToken(req, res, next) {
  const [tipo, token] = (req.get('authorization') || '').split(' ');
  if (tipo !== 'Bearer' || !token) return next(new ErrorApi(401, 'Token requerido.'));
  try {
    if (!secreto) throw new Error('Falta configurar JWT_SECRETO.');
    req.usuario = jwt.verify(token, secreto);
    next();
  } catch {
    next(new ErrorApi(401, 'Token inválido o vencido.'));
  }
}

// Permite las consultas públicas de disponibilidad sin revelar datos personales.
export function tokenOpcional(req, res, next) {
  const [tipo, token] = (req.get('authorization') || '').split(' ');
  if (!token) return next();
  try {
    if (tipo !== 'Bearer' || !secreto) throw new Error('Token inválido.');
    req.usuario = jwt.verify(token, secreto);
    next();
  } catch {
    next(new ErrorApi(401, 'Token inválido o vencido.'));
  }
}

export function soloAdmin(req, res, next) {
  if (req.usuario?.rol !== 'admin') return next(new ErrorApi(403, 'Solo los administradores pueden realizar esta operación.'));
  next();
}

export function soloEstudiante(req, res, next) {
  if (req.usuario?.rol !== 'estudiante') return next(new ErrorApi(403, 'Esta operación requiere una cuenta de estudiante.'));
  next();
}
