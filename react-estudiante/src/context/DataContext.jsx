import { createContext, useContext, useEffect, useState } from 'react';
import { listarCanchas } from '../services/api.js';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [canchas, setCanchas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let activo = true;
    setCargando(true);
    listarCanchas().then(data => { if (activo) setCanchas(data); })
      .catch(e => { if (activo) setError(e.message); })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [revision]);

  return <DataContext.Provider value={{ canchas, cargando, error, actualizarCanchas: () => setRevision(v => v + 1) }}>{children}</DataContext.Provider>;
}

export function useData() {
  const contexto = useContext(DataContext);
  if (!contexto) throw new Error('useData debe utilizarse dentro de DataProvider.');
  return contexto;
}
