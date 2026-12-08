-- init.sql: creates the database schema (tables, relationships and constraints).
-- Docker runs it automatically the first time the container starts with an empty volume.
-- Tables are created in dependency order: a table can only reference tables that already exist.

-- users: one row per registered account
CREATE TABLE users (
  id            SERIAL PRIMARY KEY,                  -- auto-increment numeric id
  username      VARCHAR(30)  NOT NULL UNIQUE,        -- UNIQUE: no two users with the same name
  email         VARCHAR(255) NOT NULL UNIQUE,        -- UNIQUE: no two users with the same email
  password_hash TEXT         NOT NULL,               -- only the bcrypt hash is stored, never the password
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()  -- filled in automatically when the row is inserted
);

-- workouts: main entity, each workout belongs to one user (relationship users 1:N workouts)
CREATE TABLE workouts (
  id           SERIAL PRIMARY KEY,
  -- Foreign key to users. ON DELETE CASCADE: deleting a user also deletes their workouts (no orphan rows)
  user_id      INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title        VARCHAR(100) NOT NULL,                    -- e.g. "Legs", "Upper A"
  workout_date DATE         NOT NULL,                    -- the day of the session (no time needed)
  duration_min INTEGER      CHECK (duration_min > 0),    -- optional; if present it must be positive
  notes        TEXT,                                     -- optional free text
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ  NOT NULL DEFAULT now()       -- the UPDATE query will set it to now() on every edit
);

-- Index to speed up the most common query: "workouts of this user ordered by date"
CREATE INDEX idx_workouts_user_date ON workouts (user_id, workout_date);

-- exercises: each exercise belongs to one workout (relationship workouts 1:N exercises)
CREATE TABLE exercises (
  id         SERIAL PRIMARY KEY,
  -- Foreign key to workouts. ON DELETE CASCADE: deleting a workout also deletes its exercises
  workout_id INTEGER      NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
  name       VARCHAR(100) NOT NULL,                                -- e.g. "Squat"
  sets       INTEGER      NOT NULL CHECK (sets > 0),               -- number of sets, at least 1
  reps       INTEGER      NOT NULL CHECK (reps > 0),               -- reps per set, at least 1
  weight_kg  NUMERIC(6,2) NOT NULL DEFAULT 0 CHECK (weight_kg >= 0), -- up to 9999.99 kg; 0 = bodyweight
  notes      TEXT                                                  -- optional free text
);
