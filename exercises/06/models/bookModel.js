import pool from '../db/pool.js';

async function getBooks() {
  try {
    const result = await pool.query('SELECT * FROM books ORDER BY id');
    return result.rows;
  } catch (error) {
    console.error('Database error:', error.message);
    throw new Error(`Database error: ${error.message}`, { cause: error });
  }
}

async function getBookById(id) {
  try {
    const result = await pool.query('SELECT * FROM books WHERE id = $1', [id]);
    return result.rows[0] || null;
  } catch (error) {
    console.error('Database error:', error.message);
    throw new Error(`Database error: ${error.message}`, { cause: error });
  }
}

async function createBook(book) {
  try {
    const result = await pool.query(
      'INSERT INTO books (title, author, year) VALUES ($1, $2, $3) RETURNING *',
      [book.title, book.author, book.year]
    );
    return result.rows[0];
  } catch (error) {
    console.error('Database error:', error.message);
    throw new Error(`Database error: ${error.message}`, { cause: error });
  }
}

async function deleteBook(id) {
  try {
    await pool.query('DELETE FROM books WHERE id = $1', [id]);
  } catch (error) {
    console.error('Database error:', error.message);
    throw new Error(`Database error: ${error.message}`, { cause: error });
  }
}

export default { getBooks, getBookById, createBook, deleteBook };
