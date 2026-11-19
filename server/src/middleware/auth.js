import jwt from 'jsonwebtoken';
import { Admin } from '../models/Admin.js';

export async function protectAdmin(req, res, next) {
  try {
    let token = null;

    // Check HTTP-only cookie first
    if (req.cookies && req.cookies.tinyhome_admin_token) {
      token = req.cookies.tinyhome_admin_token;
    } else if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in as administrator.',
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'tinyhome_luxury_jwt_secure_secret_2026_production_key'
    );

    const admin = await Admin.findById(decoded.id).select('-passwordHash');
    if (!admin || !admin.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Admin account not found or deactivated.',
      });
    }

    req.admin = admin;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session. Please log in again.',
    });
  }
}

export function requireSuperAdmin(req, res, next) {
  if (req.admin && req.admin.role === 'superadmin') {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: 'Access restricted to Super Administrators.',
  });
}
