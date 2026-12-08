// validators.js: validación propia del frontend (sin librerías).
// Sirve para dar feedback rápido al usuario ANTES de llamar a la API.
// No es seguridad: el backend vuelve a validar todo con Zod, porque esto se puede saltar.
// Cada función devuelve un objeto { campo: 'mensaje' }; si está vacío, el formulario es válido.

// Mismas reglas que el backend (authSchemas.js), para que los mensajes coincidan
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Reglas de la contraseña: mín. 8, máx. 72 (límite de bcrypt), mayúscula, minúscula y número.
// Devuelve el primer fallo encontrado, o null si es válida.
const passwordError = (password) => {
  if (password.length < 8) return 'Password must be at least 8 characters long';
  if (password.length > 72) return 'Password must be at most 72 characters long';
  if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter';
  if (!/[a-z]/.test(password)) return 'Password must contain at least one lowercase letter';
  if (!/[0-9]/.test(password)) return 'Password must contain at least one number';
  return null;
};

// Login: solo se comprueba que los campos no estén vacíos
// (las reglas de la contraseña no se aplican aquí: eso solo importa al crearla)
export const validateLogin = ({ identifier, password }) => {
  const errors = {};
  if (!identifier.trim()) errors.identifier = 'Username or email is required';
  if (!password) errors.password = 'Password is required';
  return errors;
};

// Registro: username de 3 a 30 caracteres, email con formato válido y contraseña segura
export const validateRegister = ({ username, email, password }) => {
  const errors = {};

  const trimmedUsername = username.trim();
  if (trimmedUsername.length < 3) errors.username = 'Username must be at least 3 characters long';
  else if (trimmedUsername.length > 30) errors.username = 'Username must be at most 30 characters long';

  if (!EMAIL_REGEX.test(email.trim())) errors.email = 'Email must be a valid email address';

  const passwordMessage = passwordError(password);
  if (passwordMessage) errors.password = passwordMessage;

  return errors;
};

// ---------- Entrenamientos y ejercicios (fase 8) ----------
// Los valores llegan como TEXTO desde los inputs (incluso los type="number"),
// por eso se convierten con Number() antes de comprobarlos.

// true si el texto es un número entero entre min y max (ambos incluidos)
const isIntegerBetween = (text, min, max) => {
  const number = Number(text);
  return text.trim() !== '' && Number.isInteger(number) && number >= min && number <= max;
};

// Entrenamiento: título obligatorio (máx. 100), fecha obligatoria, duración opcional (1–1440 min)
export const validateWorkout = ({ title, workout_date, duration_min, notes }) => {
  const errors = {};
  if (!title.trim()) errors.title = 'Title is required';
  else if (title.trim().length > 100) errors.title = 'Title must be at most 100 characters long';

  // <input type="date"> siempre da "YYYY-MM-DD" o '' si está vacío
  if (!workout_date) errors.workout_date = 'Date is required';

  if (duration_min.trim() !== '' && !isIntegerBetween(duration_min, 1, 1440)) {
    errors.duration_min = 'Duration must be a whole number of minutes between 1 and 1440';
  }

  if (notes.length > 1000) errors.notes = 'Notes must be at most 1000 characters long';
  return errors;
};

// Ejercicio: nombre obligatorio, series 1–100, repeticiones 1–1000, peso opcional 0–9999.99
export const validateExercise = ({ name, sets, reps, weight_kg, notes }) => {
  const errors = {};
  if (!name.trim()) errors.name = 'Name is required';
  else if (name.trim().length > 100) errors.name = 'Name must be at most 100 characters long';

  if (!isIntegerBetween(sets, 1, 100)) errors.sets = 'Sets must be a whole number between 1 and 100';
  if (!isIntegerBetween(reps, 1, 1000)) errors.reps = 'Reps must be a whole number between 1 and 1000';

  if (weight_kg.trim() !== '') {
    const weight = Number(weight_kg);
    if (Number.isNaN(weight) || weight < 0 || weight > 9999.99) {
      errors.weight_kg = 'Weight must be a number between 0 and 9999.99';
    }
  }

  if (notes.length > 1000) errors.notes = 'Notes must be at most 1000 characters long';
  return errors;
};
