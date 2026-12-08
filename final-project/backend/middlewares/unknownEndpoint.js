// unknownEndpoint.js: responde 404 a cualquier URL que no haya atendido ninguna ruta.
// Se registra DESPUÉS de todas las rutas, así que solo se llega aquí si ninguna coincidió.
export const unknownEndpoint = (req, res) => {
  res.status(404).json({ error: 'unknown endpoint' });
};
