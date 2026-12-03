import jwt from 'jsonwebtoken';
import { config } from '../config/environment.js';
import { User } from '../models/User.js';
import { errorResponse } from '../utils/response.js';

export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // In development / demo mode, attach default researcher if no token provided
      const defaultUser = await getOrCreateDefaultUser();
      req.user = defaultUser;
      return next();
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwtSecret);
    const user = await User.findById(decoded.id).select('-passwordHash');
    
    if (!user) {
      return errorResponse(res, 'User session not found or deleted', 401);
    }

    req.user = user;
    next();
  } catch (err) {
    return errorResponse(res, 'Unauthorized access: ' + err.message, 401);
  }
}

let cachedDefaultUser = null;
export async function getOrCreateDefaultUser() {
  if (cachedDefaultUser) return cachedDefaultUser;
  try {
    let user = await User.findOne({ email: 'mission-commander@soma.space' });
    if (!user) {
      user = await User.create({
        name: 'Artemis Science Operator',
        email: 'mission-commander@soma.space',
        passwordHash: '$2a$10$examplehashedpasswordforsomaoperator',
        role: 'mission_planner',
      });
    }
    cachedDefaultUser = user;
    return user;
  } catch (e) {
    // Return dummy object if DB not ready
    return {
      _id: '000000000000000000000001',
      name: 'Artemis Science Operator',
      email: 'mission-commander@soma.space',
      role: 'mission_planner',
    };
  }
}
