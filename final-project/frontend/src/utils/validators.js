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
