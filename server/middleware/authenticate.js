import { AppError } from '../utils/AppError.js';
import { verifyAccessToken } from '../utils/jwt.js';

export function authenticate(request, response, next) {
  void response;
  const authorization = request.headers.authorization;

  if (!authorization?.startsWith('Bearer ')) {
    return next(new AppError('Authentication is required.', 401));
  }

  try {
    const payload = verifyAccessToken(authorization.slice(7));
    request.auth = { userId: payload.sub, role: payload.role };
    return next();
  } catch {
    return next(new AppError('Your session is invalid or has expired.', 401));
  }
}

export function authorize(...allowedRoles) {
  return (request, response, next) => {
    void response;
    if (!allowedRoles.includes(request.auth?.role)) {
      return next(new AppError('You are not authorized to perform this action.', 403));
    }
    return next();
  };
}
