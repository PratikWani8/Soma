import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { config } from '../config/environment.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { registerSchema, loginSchema } from '../utils/validators.js';

export class AuthController {
  static async register(req, res, next) {
    try {
      const validated = registerSchema.parse(req.body);

      const existingUser = await User.findOne({ email: validated.email });
      if (existingUser) {
        return errorResponse(res, 'User email already registered', 409);
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(validated.password, salt);

      const user = await User.create({
        name: validated.name,
        email: validated.email,
        passwordHash,
        role: validated.role,
      });

      const token = jwt.sign(
        { id: user._id, email: user.email, role: user.role },
        config.jwtSecret,
        { expiresIn: config.jwtExpiresIn }
      );

      return successResponse(
        res,
        {
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
          },
          token,
        },
        'Registration successful',
        201
      );
    } catch (err) {
      next(err);
    }
  }

  static async login(req, res, next) {
    try {
      const validated = loginSchema.parse(req.body);

      const user = await User.findOne({ email: validated.email });
      if (!user) {
        return errorResponse(res, 'Invalid credentials', 401);
      }

      const isMatch = await user.comparePassword(validated.password);
      if (!isMatch) {
        return errorResponse(res, 'Invalid credentials', 401);
      }

      const token = jwt.sign(
        { id: user._id, email: user.email, role: user.role },
        config.jwtSecret,
        { expiresIn: config.jwtExpiresIn }
      );

      return successResponse(res, {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        token,
      }, 'Login successful');
    } catch (err) {
      next(err);
    }
  }

  static async me(req, res, next) {
    try {
      return successResponse(res, {
        user: req.user,
      });
    } catch (err) {
      next(err);
    }
  }
}
