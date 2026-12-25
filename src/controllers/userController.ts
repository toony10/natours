import { User, type Role } from '../models/user.model';
import { NextFunction, Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/appError';
import { signToken } from '../utils/signToken';
import jwt from 'jsonwebtoken';

export const signUp = catchAsync(async (req: Request, res: Response) => {
  const newUser = await User.create({
    name: req.body.name,
    email: req.body.email,
    role: req.body.role,
    password: req.body.password,
    passwordConfirm: req.body.passwordConfirm,
  });
  const token = signToken(newUser._id);

  res.status(201).json({
    status: 'success',
    data: {
      user: {
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      },
      token
    },
  });
});

export const login = catchAsync(async (req: Request, res: Response) => { 
 const {email, password} = req.body;

  // 1) Check if email and password exist
  if (!email || !password) {
    throw new AppError('Please provide email and password', 400);
  }

  // 2) Check if user exists && password is correct
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.correctPassword(password, user.password))) {
    throw new AppError('Incorrect email or password', 401);
  }

  // 3) If everything is ok, send token to client
  const token = signToken(user._id);

  res.status(200).json({
    status: 'success',
    data: {
      user: {
        name: user.name,
        email: user.email,
      },
      token
    },
  });
});

export const protect = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  // 1) Check if there is a token in the authorization header
  const { authorization } = req.headers;
  console.log('Authorization Header:', authorization);
  const token = authorization?.startsWith('Bearer ')
    ? authorization.split(' ')[1]
    : undefined;

  if (!token) {
    throw new AppError('You are not logged in! Please log in to get access.', 401);
  }

  // 2) Verification of token
  const { JWT_SECRET } = process.env;
  if (!JWT_SECRET) {
    throw new Error('JWT_SECRET must be set');
  }
  const decoded = jwt.verify(token, JWT_SECRET) as jwt.JwtPayload & { id: string };

  // 3) Check if user still exists
  const currentUser = await User.findById(decoded.id);
  if (!currentUser) {
    return next(new AppError('The user belonging to this token does no longer exist.', 401));
  }

  // 4) Check if user changed password after the token was issued
  if (decoded.iat !== undefined && currentUser.changePasswordAfter(decoded.iat)) {
    return next(new AppError('User recently changed password! Please log in again.', 401));
  }

  // Grant access to protected route
  req.user = currentUser;
  next();
});

// Must run after `protect`, which sets req.user
export const restrictTo = (...roles: Role[]) =>
  (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }

    next();
  };

