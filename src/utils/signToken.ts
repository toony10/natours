import jwt from 'jsonwebtoken';

export const signToken = (id: unknown) => {
  const { JWT_SECRET, JWT_EXPIRES_IN } = process.env;
  if (!JWT_SECRET || !JWT_EXPIRES_IN) {
    throw new Error('JWT_SECRET and JWT_EXPIRES_IN must be set');
  }

  return jwt.sign({ id }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN as NonNullable<jwt.SignOptions['expiresIn']>,
  });
};
