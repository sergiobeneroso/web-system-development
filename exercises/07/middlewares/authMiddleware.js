import jwt from 'jsonwebtoken';

const getTokenFrom = (request) => {
  const authorization = request.get('authorization');
  if (authorization && authorization.startsWith('Bearer ')) {
    return authorization.replace('Bearer ', '');
  }
  return null;
};

export const userExtractor = (request, response, next) => {
  const token = getTokenFrom(request);
  if (!token) {
    return response.status(401).json({ error: 'token missing' });
  }

  try {
    const decodedToken = jwt.verify(token, process.env.SECRET, {
      algorithms: ['HS256'],
    });
    if (!decodedToken.id) {
      return response.status(401).json({ error: 'token invalid' });
    }
    request.user = { id: decodedToken.id, username: decodedToken.username };
    next();
  } catch {
    return response.status(401).json({ error: 'token invalid' });
  }
};
