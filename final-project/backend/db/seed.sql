-- seed.sql: test data so the app is not empty on first launch.
-- Docker runs it right after init.sql (alphabetical order: 01-init.sql, 02-seed.sql).

-- Test user. Login: username "demo" (or email demo@example.com), password "Password123".
-- The hash was generated beforehand with bcrypt (cost 10), so the plain password is never stored.
INSERT INTO users (username, email, password_hash)
VALUES ('demo', 'demo@example.com', '$2b$10$bOP6qakPSiRQjBJpg.ScNeKc/OqJqQSqmcqhYJKQlLZB47P4lkrP.');

-- Workouts of the demo user. The id is looked up with a subquery instead of hard-coding it,
-- so the SERIAL sequences stay in sync and new rows inserted by the app never collide.
INSERT INTO workouts (user_id, title, workout_date, duration_min, notes)
VALUES
  ((SELECT id FROM users WHERE username = 'demo'), 'Legs',    '2026-12-01', 70, 'Felt strong on squats'),
  ((SELECT id FROM users WHERE username = 'demo'), 'Upper A', '2026-12-03', 60, NULL),
  ((SELECT id FROM users WHERE username = 'demo'), 'Upper B', '2026-12-05', 55, 'Short session');

-- Exercises of each workout. The workout is found by user + date, which is unique in this seed.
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
