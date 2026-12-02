const jsonServer = require('json-server');
const server = jsonServer.create();
const router = jsonServer.router('db.json');
server.use(jsonServer.defaults());
server.use(jsonServer.bodyParser);

// JSON Server elimina por defecto en DELETE; SportHub conserva la solicitud
// y registra su cancelación para que Angular y React vean el mismo historial.
server.use((req, res, next) => {
  const match = req.method === 'DELETE' && req.path.match(/^\/reservas\/(\d+)$/);
  if (match) {
    const id = Number(match[1]);
    const reserva = router.db.get('reservas').find({ id }).value();
    if (!reserva) return res.status(404).json({ message: 'Reserva no encontrada.' });
    const actualizada = { ...reserva, estado: 'cancelada', canceladaEn: new Date().toISOString() };
    router.db.get('reservas').find({ id }).assign(actualizada).write();
    return res.json(actualizada);
  }

  if (req.method !== 'POST' || req.path !== '/reservas') return next();

  const nueva = req.body || {};
  const reservas = router.db.get('reservas').value();
  const bloqueantes = reservas.filter(r =>
    Number(r.canchaId) === Number(nueva.canchaId) &&
    r.fecha === nueva.fecha &&
    ['pendiente', 'aprobada'].includes(r.estado)
  );
  const seCruza = bloqueantes.some(r =>
    nueva.horaInicio < r.horaFin && r.horaInicio < nueva.horaFin
  );
  if (seCruza) {
    return res.status(409).json({ message: 'Ese horario ya tiene una reserva pendiente o aprobada para esta cancha.' });
  }

  const mayorCodigo = reservas.reduce((mayor, r) => {
    const numero = Number(r.codigo?.match(/^RES-(\d+)$/)?.[1] || 0);
    return Math.max(mayor, numero);
  }, 0);
  req.body = {
    ...nueva,
    codigo: nueva.codigo || `RES-${String(mayorCodigo + 1).padStart(4, '0')}`,
    creadoEn: nueva.creadoEn || new Date().toISOString()
  };
  return next();
});

server.use(router);
server.listen(3000, () => console.log('SportHub API disponible en http://localhost:3000'));
