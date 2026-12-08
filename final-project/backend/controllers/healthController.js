// healthController.js: checks that the API is running and can reach the database.
import pool from '../db/pool.js';

// GET /api/health
export const getHealth = async (req, res, next) => {
  try {
    // Simplest possible query: if it answers, the database connection works
    const result = await pool.query('SELECT now() AS time');
    res.status(200).json({ status: 'ok', database: 'connected', time: result.rows[0].time });
  } catch (error) {
    // Any failure (e.g. database down) goes to the errorHandler middleware
    next(error);
  }
};
