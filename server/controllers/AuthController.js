import { AuthService } from '../services/AuthService.js';

function sendAuthenticationResponse(response, statusCode, message, data) {
  response.status(statusCode).json({ success: true, message, ...data });
}

export const AuthController = Object.freeze({
  async register(request, response) {
    const result = await AuthService.register(request.body);
    sendAuthenticationResponse(response, 201, 'User registered successfully.', result);
  },

  async login(request, response) {
    const result = await AuthService.login(request.body);
    sendAuthenticationResponse(response, 200, 'Login successful.', result);
  },

  async logout(request, response) {
    void request;
    response.status(200).json({ success: true, message: 'Logout successful.' });
  },

  async getCurrentUser(request, response) {
    const user = await AuthService.getCurrentUser(request.auth.userId);
    response.status(200).json({ success: true, user });
  },
  async updateProfile(request, response) {
  const user = await AuthService.updateProfile(
    request.auth.userId,
    request.body
  );

  response.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user,
  });
},

async changePassword(request, response) {
  const result = await AuthService.changePassword(
    request.auth.userId,
    request.body
  );

  response.status(200).json({
    success: true,
    ...result,
  });
},
});
