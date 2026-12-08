// requestLogger.js: imprime en consola cada petición que llega (método, ruta y body).

// Campos del body que nunca deben aparecer en los logs
const SENSITIVE_FIELDS = ['password'];

export const requestLogger = (req, res, next) => {
  // Copia del body con los campos sensibles ocultos (el req.body original no se modifica)
  const safeBody = { ...req.body };
  for (const field of SENSITIVE_FIELDS) {
    if (field in safeBody) {
      safeBody[field] = '***';
    }
  }

  console.log('Method:', req.method);
  console.log('Path:  ', req.path);
  console.log('Body:  ', safeBody);
  console.log('---');

  // Pasa el control al siguiente middleware; sin next() la petición se quedaría colgada
  next();
};
