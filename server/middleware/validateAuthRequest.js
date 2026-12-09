import { AppError } from '../utils/AppError.js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegistration(request, response, next) {
  void response;
  const { name, email, password } = request.body ?? {};
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
    return next(new AppError('Name must contain between 2 and 100 characters.', 400));
  }
  if (typeof email !== 'string' || !emailPattern.test(email.trim())) {
    return next(new AppError('A valid email address is required.', 400));
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    return next(new AppError('Password must contain between 8 and 128 characters.', 400));
  }
  return next();
}

export function validateLogin(request, response, next) {
  void response;
  const { email, password } = request.body ?? {};
  if (typeof email !== 'string' || !emailPattern.test(email.trim()) || typeof password !== 'string' || !password) {
    return next(new AppError('A valid email address and password are required.', 400));
  }
  return next();
}
