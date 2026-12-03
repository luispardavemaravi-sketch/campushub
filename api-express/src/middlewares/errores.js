export class ErrorApi extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

// Convierte errores conocidos en respuestas claras y registra fallos inesperados.
export function manejarErrores(error, req, res, next) {
  if (res.headersSent) return next(error);
  const status = Number(error.status) || 500;
  if (status >= 500) console.error(error);
  const respuesta = { error: status >= 500 ? 'Error interno del servidor.' : error.message };
  if (Array.isArray(error.errors)) respuesta.errores = error.errors;
  else if (status === 400) respuesta.errores = [error.message || 'Solicitud invalida.'];
  res.status(status).json(respuesta);
}

export function rutaNoEncontrada(req, res, next) {
  next(new ErrorApi(404, `No existe la ruta ${req.method} ${req.path}.`));
}
