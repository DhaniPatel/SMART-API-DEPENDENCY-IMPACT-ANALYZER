
import { AppError } from '../utils/AppError.js';
import { createAccessToken } from '../utils/jwt.js';
import { UserRepository } from '../repositories/UserRepository.js';

function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export const AuthService = Object.freeze({
  async register({ name, email, password }) {
    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await UserRepository.findByEmail(normalizedEmail);

    if (existingUser) {
      throw new AppError('An account with this email address already exists.', 409);
    }

    const user = await UserRepository.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });

    return { token: createAccessToken(user), user: toPublicUser(user) };
  },

  async login({ email, password }) {
    const user = await UserRepository.findByEmail(email.trim().toLowerCase());

    if (!user || !(await user.comparePassword(password))) {
      throw new AppError('Invalid email or password.', 401);
    }

    return { token: createAccessToken(user), user: toPublicUser(user) };
  },

  async getCurrentUser(userId) {
    const user = await UserRepository.findById(userId);

    if (!user) {
      throw new AppError('User account was not found.', 404);
    }

    return toPublicUser(user);
  },

  async updateProfile(userId, { name, email }) {
    const user = await UserRepository.findById(userId);

    if (!user) {
      throw new AppError('User account was not found.', 404);
    }

    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
      throw new AppError('Name must contain between 2 and 100 characters.', 400);
    }

    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      throw new AppError('Please provide a valid email address.', 400);
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (normalizedEmail !== user.email) {
      const existingUser = await UserRepository.findByEmail(normalizedEmail);

      if (existingUser) {
        throw new AppError('An account with this email address already exists.', 409);
      }
    }

    user.name = name.trim();
    user.email = normalizedEmail;

    await user.save();

    return toPublicUser(user);
  },

  async changePassword(userId, { currentPassword, newPassword }) {
    if (
      typeof currentPassword !== 'string' ||
      typeof newPassword !== 'string' ||
      newPassword.length < 8
    ) {
      throw new AppError('Provide your current password and a new password of at least 8 characters.', 400);
    }

    const user = await UserRepository.findByIdWithPassword(userId);

    if (!user) {
      throw new AppError('User account was not found.', 404);
    }

    const isPasswordValid = await user.comparePassword(currentPassword);

    if (!isPasswordValid) {
      throw new AppError('Your current password is incorrect.', 401);
    }

    if (currentPassword === newPassword) {
      throw new AppError('Your new password must be different from your current password.', 400);
    }

    user.password = newPassword;

    // The existing User model pre-save hook hashes the new password.
    await user.save();

    return { message: 'Password changed successfully.' };
  },
});
