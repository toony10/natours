import { Request } from 'express'
import type { HydratedDocument } from 'mongoose'
import type { IUser } from '../models/user.model'

declare global {
  namespace Express {
    interface Request {
      requestTime?: string
      user?: HydratedDocument<IUser>
    }
  }
}

export {}