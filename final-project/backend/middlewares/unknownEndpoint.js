// unknownEndpoint.js: answers 404 for any URL that no route has handled.
// It is registered AFTER all the routes, so it is only reached when none of them matched.
export const unknownEndpoint = (req, res) => {
  res.status(404).json({ error: 'unknown endpoint' });
};
