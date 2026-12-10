import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from './db.js';

const router = Router();

// ---------- Validación de datos de entrada ----------
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/; // 8+ caracteres, minúscula, mayúscula y número

const isValidTitle = (title) => typeof title === 'string' && title.trim().length >= 1 && title.trim().length <= 100;

// SQLite guarda done como 0/1; la API lo devuelve como true/false
const toTask = (row) => ({ id: row.id, title: row.title, done: Boolean(row.done) });

const createToken = (userId) => jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '1h' });

// ---------- Autenticación ----------
router.post('/auth/register', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || !EMAIL.test(email)) {
    return res.status(400).json({ error: 'Invalid email' });
  }
  if (typeof password !== 'string' || !PASSWORD.test(password)) {
    return res.status(400).json({ error: 'Password needs 8+ characters, an uppercase letter, a lowercase letter and a number' });
  }
  // Consultas parametrizadas (?): los datos nunca se pegan en el SQL, así no hay inyección SQL
  if (db.prepare('SELECT id FROM users WHERE email = ?').get(email)) {
    return res.status(409).json({ error: 'Email already registered' });
  }
  const hash = await bcrypt.hash(password, 10);
  const { lastInsertRowid } = db.prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)').run(email, hash);
  res.status(201).json({ token: createToken(Number(lastInsertRowid)) });
});

router.post('/auth/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(String(email));
  // Mismo mensaje si falla el email o la contraseña: no damos pistas a un atacante
  if (!user || !(await bcrypt.compare(String(password), user.password_hash))) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  res.json({ token: createToken(user.id) });
});

// Middleware: comprueba el token "Authorization: Bearer <token>" y guarda el id del usuario
const authenticate = (req, res, next) => {
  const token = req.get('Authorization')?.replace('Bearer ', '');
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }).userId;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

// ---------- CRUD de tareas (todas protegidas) ----------
// Todas las consultas filtran por user_id: nadie puede ver ni tocar las tareas de otro
router.get('/tasks', authenticate, (req, res) => {
  const rows = db.prepare('SELECT * FROM tasks WHERE user_id = ? ORDER BY id').all(req.userId);
  res.json(rows.map(toTask));
});

router.post('/tasks', authenticate, (req, res) => {
  if (!isValidTitle(req.body?.title)) return res.status(400).json({ error: 'Title must be 1-100 characters' });
  const row = db.prepare('INSERT INTO tasks (user_id, title) VALUES (?, ?) RETURNING *').get(req.userId, req.body.title.trim());
  res.status(201).json(toTask(row));
});

router.put('/tasks/:id', authenticate, (req, res) => {
  const { title, done } = req.body ?? {};
  if (!isValidTitle(title)) return res.status(400).json({ error: 'Title must be 1-100 characters' });
  if (typeof done !== 'boolean') return res.status(400).json({ error: 'done must be true or false' });
  const row = db
    .prepare('UPDATE tasks SET title = ?, done = ? WHERE id = ? AND user_id = ? RETURNING *')
    .get(title.trim(), done ? 1 : 0, Number(req.params.id), req.userId);
  if (!row) return res.status(404).json({ error: 'Task not found' });
  res.json(toTask(row));
});

router.delete('/tasks/:id', authenticate, (req, res) => {
  const { changes } = db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?').run(Number(req.params.id), req.userId);
  if (changes === 0) return res.status(404).json({ error: 'Task not found' });
  res.status(204).end();
});

export default router;
