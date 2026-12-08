-- init.sql: crea el esquema de la base de datos (tablas, relaciones y restricciones).
-- Docker lo ejecuta automáticamente la primera vez que arranca el contenedor con el volumen vacío.
-- Las tablas se crean en orden de dependencia: una tabla solo puede referenciar tablas que ya existen.

-- users: una fila por cada cuenta registrada
CREATE TABLE users (
  id            SERIAL PRIMARY KEY,                  -- id numérico autoincremental
  username      VARCHAR(30)  NOT NULL UNIQUE,        -- UNIQUE: no puede haber dos usuarios con el mismo nombre
  email         VARCHAR(255) NOT NULL UNIQUE,        -- UNIQUE: no puede haber dos usuarios con el mismo email
  password_hash TEXT         NOT NULL,               -- solo se guarda el hash de bcrypt, nunca la contraseña
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()  -- se rellena sola al insertar la fila
);

-- workouts: entidad principal; cada entrenamiento pertenece a un usuario (relación users 1:N workouts)
CREATE TABLE workouts (
  id           SERIAL PRIMARY KEY,
  -- Clave foránea a users. ON DELETE CASCADE: al borrar un usuario se borran sus entrenamientos (sin filas huérfanas)
  user_id      INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title        VARCHAR(100) NOT NULL,                    -- p. ej. "Legs", "Upper A"
  workout_date DATE         NOT NULL,                    -- día de la sesión (no hace falta la hora)
  duration_min INTEGER      CHECK (duration_min > 0),    -- opcional; si se indica, tiene que ser positiva
  notes        TEXT,                                     -- texto libre opcional
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ  NOT NULL DEFAULT now()       -- la consulta UPDATE lo pone a now() en cada edición
);

-- Índice para acelerar la consulta más habitual: "entrenamientos de este usuario ordenados por fecha"
CREATE INDEX idx_workouts_user_date ON workouts (user_id, workout_date);

-- exercises: cada ejercicio pertenece a un entrenamiento (relación workouts 1:N exercises)
CREATE TABLE exercises (
  id         SERIAL PRIMARY KEY,
  -- Clave foránea a workouts. ON DELETE CASCADE: al borrar un entrenamiento se borran sus ejercicios
  workout_id INTEGER      NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
  name       VARCHAR(100) NOT NULL,                                -- p. ej. "Squat"
  sets       INTEGER      NOT NULL CHECK (sets > 0),               -- número de series, al menos 1
  reps       INTEGER      NOT NULL CHECK (reps > 0),               -- repeticiones por serie, al menos 1
  weight_kg  NUMERIC(6,2) NOT NULL DEFAULT 0 CHECK (weight_kg >= 0), -- hasta 9999.99 kg; 0 = peso corporal
  notes      TEXT                                                  -- texto libre opcional
);
