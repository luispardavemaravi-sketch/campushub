import { createContext, useContext, useEffect, useState } from 'react';
import { Usuario } from '../core/modelos.js';
import { loginApi } from '../services/api.js';

const AuthContext = createContext(null);

function usuarioSeguro(usuario) {
  return new Usuario({ id: usuario.id, nombre: usuario.nombre, correo: usuario.correo, codigo: usuario.codigo, rol: usuario.rol });
}

function leerSesion() {
  try {
    const token = localStorage.getItem('sporthub_token');
    const guardado = JSON.parse(localStorage.getItem('sporthub_usuario'));
    if (!token || guardado?.rol !== 'estudiante') return null;
    const usuario = usuarioSeguro(guardado);
    return { usuario, token };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(leerSesion);

  useEffect(() => {
    const cerrarSesionExpirada = () => setSesion(null);
    window.addEventListener('sporthub:session-expirada', cerrarSesionExpirada);
    return () => window.removeEventListener('sporthub:session-expirada', cerrarSesionExpirada);
  }, []);

  async function iniciarSesion(identificador, password) {
    try {
      const respuesta = await loginApi(identificador, password);
      const nuevaSesion = { usuario: usuarioSeguro(respuesta.usuario), token: respuesta.token };
      setSesion(nuevaSesion);
      localStorage.setItem('sporthub_usuario', JSON.stringify(nuevaSesion.usuario));
      localStorage.setItem('sporthub_token', nuevaSesion.token);
      return { ok: true };
    } catch (error) {
      return { ok: false, mensaje: error.message };
    }
  }

  function cerrarSesion() {
    setSesion(null);
    localStorage.removeItem('sporthub_usuario');
    localStorage.removeItem('sporthub_token');
  }

  return (
    <AuthContext.Provider value={{ usuario: sesion?.usuario || null, autenticado: Boolean(sesion?.token), iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe utilizarse dentro de AuthProvider.');
  return contexto;
}
