import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export const AUTH_COOKIE_NAME = 'casthub_token';

export const signAuthToken = (userId) => {
  return jwt.sign({ sub: userId.toString() }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
};

export const verifyAuthToken = (token) => {
  return jwt.verify(token, env.jwtSecret);
};

export const getCookieOptions = () => ({
  httpOnly: true,
  secure: env.isProduction,
  sameSite: env.isProduction ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: '/',
});

export const setAuthCookie = (res, userId) => {
  const token = signAuthToken(userId);
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());
  return token;
};

export const clearAuthCookie = (res) => {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/',
  });
};
