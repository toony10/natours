import {User} from '../models/user.model';
import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';

export const signUp = catchAsync(async (req: Request, res: Response) => {
  const newUser = await User.create(req.body);

  res.status(201).json({
    status: 'success',
    data: {
      user: newUser,
    },
  });
});