import { createContext, useContext, useState } from 'react';
import dbInicial from '../data/db.json';
import { Usuario } from '../core/modelos.js';
import { loginApi } from '../services/api.js';

const AuthContext = createContext(null);

function usuarioSeguro(usuario) {
  return new Usuario({
    id: usuario.id,
    nombre: usuario.nombre,
    correo: usuario.correo,
    codigo: usuario.codigo,
    rol: usuario.rol
  });
}

function leerSesion() {
  try {
    const guardado = JSON.parse(localStorage.getItem('sporthub_usuario'));
    const usuario = dbInicial.usuarios.find(
      item => Number(item.id) === Number(guardado?.id)
    );

    if (usuario?.rol !== 'estudiante') {
      localStorage.removeItem('sporthub_usuario');
      return null;
    }

    return usuarioSeguro(usuario);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {

  const [usuario, setUsuario] = useState(() => {
    return leerSesion();
  });

  async function iniciarSesion(identificador, password) {
    try {
      const usuarioDeSesion = usuarioSeguro(await loginApi(identificador, password));
      setUsuario(usuarioDeSesion);
      localStorage.setItem('sporthub_usuario', JSON.stringify(usuarioDeSesion));
      return { ok: true };
    } catch (error) {
      return { ok: false, mensaje: error.message };
    }
  }

  function cerrarSesion() {
    setUsuario(null);
    localStorage.removeItem('sporthub_usuario');
  }

  return (
    <AuthContext.Provider value={{
      usuario,
      autenticado: Boolean(usuario),
      iniciarSesion,
      cerrarSesion
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider.');
  }

  return contexto;
}
