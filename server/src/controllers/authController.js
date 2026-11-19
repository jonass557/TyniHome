import jwt from 'jsonwebtoken';
import { Admin } from '../models/Admin.js';
import { AuditLog } from '../models/AuditLog.js';

const JWT_SECRET = process.env.JWT_SECRET || 'tinyhome_luxury_jwt_secure_secret_2026_production_key';
const COOKIE_NAME = 'tinyhome_admin_token';

function sendTokenResponse(admin, statusCode, res) {
  const token = jwt.sign({ id: admin._id, email: admin.email, role: admin.role }, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

  const cookieOptions = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
  };

  res.cookie(COOKIE_NAME, token, cookieOptions);

  return res.status(statusCode).json({
    success: true,
    token, // Also return token for clients that want Bearer fallback
    admin: {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    },
  });
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase() });
    if (!admin || !admin.isActive) {
      return res.status(401).json({ success: false, message: 'Invalid administrative credentials' });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid administrative credentials' });
    }

    admin.lastLogin = new Date();
    await admin.save();

    await AuditLog.create({
      adminEmail: admin.email,
      action: 'ADMIN_LOGIN',
      targetType: 'Auth',
      targetId: admin._id.toString(),
      details: 'Administrator successfully logged in',
      ipAddress: req.ip || '',
    });

    return sendTokenResponse(admin, 200, res);
  } catch (error) {
    next(error);
  }
}

export async function logout(req, res) {
  res.cookie(COOKIE_NAME, 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });

  if (req.admin) {
    await AuditLog.create({
      adminEmail: req.admin.email,
      action: 'ADMIN_LOGOUT',
      targetType: 'Auth',
      targetId: req.admin._id.toString(),
      details: 'Administrator logged out',
    });
  }

  return res.status(200).json({ success: true, message: 'Successfully logged out' });
}

export async function getMe(req, res) {
  return res.status(200).json({
    success: true,
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
      lastLogin: req.admin.lastLogin,
    },
  });
}
