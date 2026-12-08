// errorHandler.js: central place where every error ends up (controllers call next(error)).
// Express recognises it as an error handler because it has 4 parameters (error, req, res, next).
// It must be registered LAST, after the routes and unknownEndpoint.
export const errorHandler = (error, req, res, next) => {
  // Always log the error on the server, so it can be debugged
  console.error('Error:', error.message);

  // Malformed JSON in the request body (thrown by express.json())
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'malformatted JSON' });
  }

  // Errors may carry their own status (e.g. 400); otherwise it is an unexpected 500
  const status = error.status || 500;
  const isProduction = process.env.NODE_ENV === 'production';

  // In production a 500 never reveals internal details to the client
  const body = {
    error: status === 500 && isProduction ? 'internal server error' : error.message,
  };

  // In development the stack trace is included to help debugging
  if (!isProduction) {
    body.stack = error.stack;
  }

  res.status(status).json(body);
};
