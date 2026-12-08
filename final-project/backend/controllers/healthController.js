// healthController.js: comprueba que la API está en marcha y puede llegar a la base de datos.
import pool from '../db/pool.js';

// GET /api/health
export const getHealth = async (req, res, next) => {
  try {
    // La consulta más simple posible: si responde, la conexión con la base de datos funciona
    const result = await pool.query('SELECT now() AS time');
    res.status(200).json({ status: 'ok', database: 'connected', time: result.rows[0].time });
  } catch (error) {
    // Cualquier fallo (p. ej. la base de datos caída) va al middleware errorHandler
    next(error);
  }
};
