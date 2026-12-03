import { useEffect, useState } from 'react';

function calcularTiempo(destino, ahora) {
  const restante = Math.max(0, destino - ahora);
  return {
    dias: Math.floor(restante / 86400000),
    horas: Math.floor((restante % 86400000) / 3600000),
    minutos: Math.floor((restante % 3600000) / 60000),
    segundos: Math.floor((restante % 60000) / 1000),
    terminado: restante === 0
  };
}

export default function useCountdown(fechaDestino) {
  const destino = fechaDestino ? new Date(fechaDestino).getTime() : NaN;
  const [ahora, setAhora] = useState(() => Date.now());

  useEffect(() => {
    if (!Number.isFinite(destino)) return undefined;

    setAhora(Date.now());
    const intervalo = window.setInterval(() => setAhora(Date.now()), 1000);
    return () => window.clearInterval(intervalo);
  }, [destino]);

  if (!Number.isFinite(destino)) return null;
  return calcularTiempo(destino, ahora);
}
