-- Esquema de la base de datos. db.js lo ejecuta al arrancar;
-- IF NOT EXISTS hace que no falle si las tablas ya existen.

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT NOT NULL UNIQUE,          -- no puede haber dos usuarios con el mismo email
  password_hash TEXT NOT NULL                  -- nunca guardamos la contraseña, solo su hash (bcrypt)
);

CREATE TABLE IF NOT EXISTS tasks (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  -- Clave foránea: cada tarea pertenece a un usuario; si se borra el usuario, se borran sus tareas
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title   TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 100),
  done    INTEGER NOT NULL DEFAULT 0 CHECK (done IN (0, 1))  -- SQLite no tiene BOOLEAN: 0 = no, 1 = sí
);
