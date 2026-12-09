
import { User } from '../models/User.js';

export const UserRepository = Object.freeze({
  findByEmail(email) {
    return User.findOne({ email }).select('+password');
  },

  findById(id) {
    return User.findById(id);
  },

  findByIdWithPassword(id) {
    return User.findById(id).select('+password');
  },

  create(userData) {
    return User.create(userData);
  },
});
