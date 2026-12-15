import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import path from 'path';
import { pool } from '../db';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_forensics_key_2026_safe';
const TOKEN_EXPIRE = '24h';

// 1. User Registration
export const register = async (req: Request, res: Response): Promise<void> => {
  const { full_name, email, password, role } = req.body;

  if (!full_name || !email || !password) {
    res.status(400).json({ status: 'error', message: 'Name, email, and password are required.' });
    return;
  }

  try {
    const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      res.status(409).json({ status: 'error', message: 'Email is already registered.' });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);
    const userRole = ['admin', 'investigator', 'analyst'].includes(role) ? role : 'investigator';

    const newUserQuery = `
      INSERT INTO users (full_name, email, password_hash, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, full_name, email, role, created_at;
    `;
    const result = await pool.query(newUserQuery, [full_name, email, password_hash, userRole]);
    const user = result.rows[0];

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: TOKEN_EXPIRE }
    );

    res.status(201).json({ status: 'success', data: { user, token } });
  } catch (error: any) {
    console.error('Registration Error Details:', error);
    res.status(500).json({ status: 'error', message: error.message || 'Internal server error during registration.' });
  }
};

// 2. User Login
export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ status: 'error', message: 'Email and password are required.' });
    return;
  }

  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      res.status(401).json({ status: 'error', message: 'Invalid email or password.' });
      return;
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      res.status(401).json({ status: 'error', message: 'Invalid email or password.' });
      return;
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: TOKEN_EXPIRE }
    );

    res.status(200).json({
      status: 'success',
      data: {
        user: {
          id: user.id,
          full_name: user.full_name,
          email: user.email,
          role: user.role,
          created_at: user.created_at,
        },
        token,
      },
    });
  } catch (error: any) {
    console.error('Login Error Details:', error);
    res.status(500).json({ status: 'error', message: error.message || 'Internal server error during login.' });
  }
};

// 3. Update Authenticated User Profile (PUT /api/auth/profile)
export const updateProfile = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const { full_name, email } = req.body;

  if (!userId) {
    res.status(401).json({ status: 'error', message: 'User not authenticated.' });
    return;
  }

  if (!full_name?.trim() || !email?.trim()) {
    res.status(400).json({ status: 'error', message: 'Full name and email are required.' });
    return;
  }

  try {
    const emailConflict = await pool.query(
      'SELECT id FROM users WHERE email = $1 AND id <> $2',
      [email.trim(), userId]
    );
    if (emailConflict.rows.length > 0) {
      res.status(409).json({ status: 'error', message: 'Email is already in use by another account.' });
      return;
    }

    const updateQuery = `
      UPDATE users
      SET full_name = $1, email = $2
      WHERE id = $3
      RETURNING id, full_name, email, role, created_at;
    `;
    const result = await pool.query(updateQuery, [full_name.trim(), email.trim(), userId]);

    if (result.rows.length === 0) {
      res.status(404).json({ status: 'error', message: 'User not found.' });
      return;
    }

    const updatedUser = result.rows[0];
    const token = jwt.sign(
      { id: updatedUser.id, email: updatedUser.email, role: updatedUser.role },
      JWT_SECRET,
      { expiresIn: TOKEN_EXPIRE }
    );

    res.status(200).json({
      status: 'success',
      data: { user: updatedUser, token },
    });
  } catch (error: any) {
    console.error('Update Profile Error Details:', error);
    res.status(500).json({ status: 'error', message: error.message || 'Failed to update profile.' });
  }
};

// 4. Change Authenticated User Password (PUT /api/auth/password)
export const changePassword = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const { current_password, new_password } = req.body;

  if (!userId) {
    res.status(401).json({ status: 'error', message: 'User not authenticated.' });
    return;
  }

  if (!current_password || !new_password) {
    res.status(400).json({ status: 'error', message: 'Current password and new password are required.' });
    return;
  }

  if (new_password.length < 6) {
    res.status(400).json({ status: 'error', message: 'New password must be at least 6 characters.' });
    return;
  }

  try {
    const userResult = await pool.query('SELECT id, password_hash FROM users WHERE id = $1', [userId]);
    if (userResult.rows.length === 0) {
      res.status(404).json({ status: 'error', message: 'User not found.' });
      return;
    }

    const user = userResult.rows[0];
    const isMatch = await bcrypt.compare(current_password, user.password_hash);
    if (!isMatch) {
      res.status(401).json({ status: 'error', message: 'Current password is incorrect.' });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const newHash = await bcrypt.hash(new_password, salt);

    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [newHash, userId]);

    res.status(200).json({ status: 'success', message: 'Password updated successfully.' });
  } catch (error: any) {
    console.error('Change Password Error Details:', error);
    res.status(500).json({ status: 'error', message: error.message || 'Failed to change password.' });
  }
};