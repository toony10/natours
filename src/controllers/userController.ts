import {User} from '../models/user.model';
import { NextFunction, Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/appError';
import { signToken } from '../utils/signToken';

export const signUp = catchAsync(async (req: Request, res: Response) => {
  const newUser = await User.create({
    name: req.body.name,
    email: req.body.email,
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

  next();
});

