import bcrypt from 'bcryptjs';
import { leerDatos } from '../data/database.js';
import { ErrorApi } from '../middlewares/errores.js';
import { firmarToken } from '../middlewares/auth.js';

export async function iniciarSesion(req, res, next) {
  try {
    const { correo, codigo, identificador, password } = req.body || {};
    const usuarioClave = String(identificador || correo || codigo || '').trim().toLowerCase();
    if (!usuarioClave || typeof password !== 'string' || !password) {
      throw new ErrorApi(400, 'Ingresa tu correo o código y contraseña.', ['correo, código y contraseña son obligatorios.']);
    }
    const datos = await leerDatos();
    const usuario = datos.usuarios.find(item =>
      item.correo.toLowerCase() === usuarioClave || item.codigo.toLowerCase() === usuarioClave
    );
    // El hash bcrypt permite comparar la contraseña sin guardar texto legible.
    if (!usuario || !(await bcrypt.compare(password, usuario.password))) {
      throw new ErrorApi(401, 'Credenciales incorrectas.');
    }
    // El perfil público excluye la contraseña antes de devolverlo al cliente.
    const { password: _, ...usuarioPublico } = usuario;
    res.json({ token: firmarToken(usuario), usuario: usuarioPublico });
  } catch (error) {
    next(error);
  }
}
