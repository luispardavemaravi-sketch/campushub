import { useCallback, useEffect, useState } from 'react';
import { cancelarReservaApi, crearReservaApi, listarReservasApi } from '../services/api.js';

export default function useReservas(usuarioId) {
  const [datos, setDatos] = useState([]);
  const [cargando, setCargando] = useState(Boolean(usuarioId));
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    if (!usuarioId) { setDatos([]); setCargando(false); return; }
    setCargando(true); setError('');
    try { setDatos(await listarReservasApi(usuarioId)); }
    catch (e) { setError(e.message); }
    finally { setCargando(false); }
  }, [usuarioId]);

  useEffect(() => { cargar(); }, [cargar]);

  const crear = useCallback(async reserva => {
    const nueva = await crearReservaApi(reserva);
    await cargar();
    return nueva;
  }, [cargar]);

  const cancelar = useCallback(async id => {
    try {
      const resultado = await cancelarReservaApi(id);
      await cargar();
      return resultado;
    } catch (e) { setError(e.message); throw e; }
  }, [cargar]);

  return { datos, cargando, error, crear, cancelar, actualizar: cargar };
}
