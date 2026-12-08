-- seed.sql: datos de prueba para que la app no esté vacía al arrancarla por primera vez.
-- Docker lo ejecuta justo después de init.sql (orden alfabético: 01-init.sql, 02-seed.sql).

-- Usuario de prueba. Login: usuario "demo" (o email demo@example.com), contraseña "Password123".
-- El hash se generó antes con bcrypt (coste 10), así que la contraseña en claro nunca se guarda.
INSERT INTO users (username, email, password_hash)
VALUES ('demo', 'demo@example.com', '$2b$10$bOP6qakPSiRQjBJpg.ScNeKc/OqJqQSqmcqhYJKQlLZB47P4lkrP.');

-- Entrenamientos del usuario demo. El id se busca con una subconsulta en vez de escribirlo a mano,
-- para que las secuencias SERIAL sigan bien y las filas que cree la app nunca choquen.
INSERT INTO workouts (user_id, title, workout_date, duration_min, notes)
VALUES
  ((SELECT id FROM users WHERE username = 'demo'), 'Legs',    '2026-12-01', 70, 'Felt strong on squats'),
  ((SELECT id FROM users WHERE username = 'demo'), 'Upper A', '2026-12-03', 60, NULL),
  ((SELECT id FROM users WHERE username = 'demo'), 'Upper B', '2026-12-05', 55, 'Short session');

-- Ejercicios de cada entrenamiento. El entrenamiento se localiza por usuario + fecha, que en este seed es única.
INSERT INTO exercises (workout_id, name, sets, reps, weight_kg, notes)
VALUES
  ((SELECT w.id FROM workouts w JOIN users u ON u.id = w.user_id WHERE u.username = 'demo' AND w.workout_date = '2026-12-01'), 'Squat',             5, 5,  100.00, NULL),
  ((SELECT w.id FROM workouts w JOIN users u ON u.id = w.user_id WHERE u.username = 'demo' AND w.workout_date = '2026-12-01'), 'Romanian deadlift', 3, 8,   80.00, NULL),
  ((SELECT w.id FROM workouts w JOIN users u ON u.id = w.user_id WHERE u.username = 'demo' AND w.workout_date = '2026-12-01'), 'Leg press',         3, 12, 150.00, 'Slow eccentric'),
  ((SELECT w.id FROM workouts w JOIN users u ON u.id = w.user_id WHERE u.username = 'demo' AND w.workout_date = '2026-12-03'), 'Bench press',       5, 5,   80.00, NULL),
  ((SELECT w.id FROM workouts w JOIN users u ON u.id = w.user_id WHERE u.username = 'demo' AND w.workout_date = '2026-12-03'), 'Barbell row',       4, 8,   70.00, NULL),
  ((SELECT w.id FROM workouts w JOIN users u ON u.id = w.user_id WHERE u.username = 'demo' AND w.workout_date = '2026-12-03'), 'Pull-up',           3, 10,   0.00, 'Bodyweight'),
  ((SELECT w.id FROM workouts w JOIN users u ON u.id = w.user_id WHERE u.username = 'demo' AND w.workout_date = '2026-12-05'), 'Overhead press',    4, 6,   50.00, NULL),
  ((SELECT w.id FROM workouts w JOIN users u ON u.id = w.user_id WHERE u.username = 'demo' AND w.workout_date = '2026-12-05'), 'Dumbbell curl',     3, 12,  14.00, NULL);
