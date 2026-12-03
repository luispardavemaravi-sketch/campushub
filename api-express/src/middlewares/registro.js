// Registra el método, la ruta y el tiempo cuando termina cada respuesta.
export function registrarPeticion(req, res, next) {
  const inicio = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - inicio}ms`);
  });
  next();
}
