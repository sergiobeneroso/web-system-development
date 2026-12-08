// authenticate.js: protects routes. Checks the JWT of the request and, if it is valid,
// stores the user in req.user so the controllers know WHO is making the request.
import jwt from 'jsonwebtoken';

export const authenticate = (req, res, next) => {
  // The frontend sends the header "Authorization: Bearer <token>"
  const authorization = req.get('authorization');
  if (!authorization || !authorization.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'token missing' });
  }
  const token = authorization.replace('Bearer ', '');

  try {
    // verify checks the signature with JWT_SECRET and the expiry date. If the token was
    // modified, signed with another secret or has expired, it throws an error.
    // algorithms: only HS256 is accepted (prevents algorithm-swapping attacks).
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    req.user = { id: decoded.id, username: decoded.username };
    next();
  } catch (error) {
    // Expired token gets its own message so the frontend/user knows to log in again
    const message = error.name === 'TokenExpiredError' ? 'token expired' : 'token invalid';
    return res.status(401).json({ error: message });
  }
};
