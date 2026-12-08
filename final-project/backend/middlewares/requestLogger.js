// requestLogger.js: prints every incoming request to the console (method, path and body).

// Body fields that must never appear in the logs
const SENSITIVE_FIELDS = ['password'];

export const requestLogger = (req, res, next) => {
  // Copy of the body with the sensitive fields hidden (the original req.body is not modified)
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

  // Passes control to the next middleware; without next() the request would hang
  next();
};
