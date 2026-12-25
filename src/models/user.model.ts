import mongoose from 'mongoose';
import validator from 'validator';
import bcrypt from 'bcryptjs';

export type Role = 'user' | "guide" | "lead-guide" | 'admin';

export interface IUser {
  name: string;
  email: string;
  role: Role;
  photo?: string;
  password: string;
  passwordConfirm?: string;
  passwordChangedAt?: Date;
}

interface IUserMethods {
  correctPassword(
    candidatePassword: string,
    userPassword: string,
  ): Promise<boolean>;
  changePasswordAfter(JWTTimestamp: number): boolean;
}

type UserModel = mongoose.Model<IUser, {}, IUserMethods>;

const userSchema = new mongoose.Schema<IUser, UserModel, IUserMethods>({
  name: {
    type: String,
    required: [true, 'Please tell us your name'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Please provide your email'],
    unique: true,
    lowercase: true,
    trim: true,
    validate: {
      validator: (val: string) => validator.isEmail(val),
      message: 'Please provide a valid email',
    },
  },
  role: {
    type: String,
    enum: ['user', 'guide', 'lead-guide', 'admin'],
    default: 'user'
  },
  photo: String,
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: [8, 'Password must have at least 8 characters'],
    select: false,
  },
  passwordConfirm: {
    type: String,
    required: [true, 'Please confirm your password'],
    validate: {
      // Only works on CREATE and SAVE
      validator: function (this: IUser, el: string) {
        return el === this.password;
      },
      message: 'Passwords are not the same',
    },
  },
  passwordChangedAt: Date,
});

userSchema.pre('save', async function () {
  // Only hash the password if it was actually modified
  if (!this.isModified('password')) return;

  this.password = await bcrypt.hash(this.password, 12);

  // Don't persist the confirmation field
  this.set('passwordConfirm', undefined);
});

userSchema.method(
  'correctPassword',
  async function (candidatePassword: string, userPassword: string) {
    return bcrypt.compare(candidatePassword, userPassword);
  },
);

// Returns true if the password was changed after the JWT was issued
userSchema.method('changePasswordAfter', function (JWTTimestamp: number) {
  if (this.passwordChangedAt) {
    const changedTimestamp = Math.floor(this.passwordChangedAt.getTime() / 1000);
    return JWTTimestamp < changedTimestamp;
  }

  // False means the password was NOT changed
  return false;
});

export const User = mongoose.model<IUser, UserModel>('User', userSchema);
