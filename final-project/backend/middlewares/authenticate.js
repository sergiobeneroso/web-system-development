// authenticate.js: protege las rutas. Comprueba el JWT de la petición y, si es válido,
// guarda el usuario en req.user para que los controladores sepan QUIÉN hace la petición.
import jwt from 'jsonwebtoken';

export const authenticate = (req, res, next) => {
  // El frontend envía la cabecera "Authorization: Bearer <token>"
  const authorization = req.get('authorization');
  if (!authorization || !authorization.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'token missing' });
  }
  const token = authorization.replace('Bearer ', '');

  try {
    // verify comprueba la firma con JWT_SECRET y la fecha de caducidad. Si el token se ha
    // modificado, se firmó con otro secreto o ha caducado, lanza un error.
    // algorithms: solo se acepta HS256 (evita ataques que cambian el algoritmo del token).
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    req.user = { id: decoded.id, username: decoded.username };
    next();
  } catch (error) {
    // El token caducado tiene su propio mensaje, para que el frontend sepa que hay que volver a iniciar sesión
    const message = error.name === 'TokenExpiredError' ? 'token expired' : 'token invalid';
    return res.status(401).json({ error: message });
  }
};
