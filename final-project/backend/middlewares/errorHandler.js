// errorHandler.js: sitio central al que llegan todos los errores (los controladores llaman a next(error)).
// Express lo reconoce como manejador de errores porque tiene 4 parámetros (error, req, res, next).
// Tiene que registrarse el ÚLTIMO, después de las rutas y de unknownEndpoint.
export const errorHandler = (error, req, res, next) => {
  // Siempre se registra el error en el servidor, para poder depurarlo
  console.error('Error:', error.message);

  // JSON mal formado en el body de la petición (lo lanza express.json())
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'malformatted JSON' });
  }

  // Un error puede traer su propio código (p. ej. 400); si no, es un 500 inesperado
  const status = error.status || 500;
  const isProduction = process.env.NODE_ENV === 'production';

  // En producción un 500 nunca revela detalles internos al cliente
  const body = {
    error: status === 500 && isProduction ? 'internal server error' : error.message,
  };

  // En desarrollo se incluye el stack trace para ayudar a depurar
  if (!isProduction) {
    body.stack = error.stack;
  }

  res.status(status).json(body);
};
