import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../config/database';
import { AppError, asyncHandler } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { email, password, firstName, lastName, role, company } = req.body;

  // Validate input
  if (!email || !password || !firstName || !lastName) {
    throw new AppError('Todos los campos son requeridos', 400);
  }

  // Check if user exists
  const existingUser = await query('SELECT * FROM users WHERE email = $1', [email]);
  if (existingUser.rows.length > 0) {
    throw new AppError('El email ya está registrado', 400);
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user
  const result = await query(
    `INSERT INTO users (email, password, first_name, last_name, role, company)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, email, first_name, last_name, role, company, created_at`,
    [email, hashedPassword, firstName, lastName, role || 'estimator', company]
  );

  const user = result.rows[0];

  // Generate token
  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  res.status(201).json({
    success: true,
    data: {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        company: user.company,
        createdAt: user.created_at,
      },
      token,
    },
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new AppError('Email y contraseña son requeridos', 400);
  }

  // Find user
  const result = await query('SELECT * FROM users WHERE email = $1', [email]);
  if (result.rows.length === 0) {
    throw new AppError('Credenciales inválidas', 401);
  }

  const user = result.rows[0];

  // Verify password
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new AppError('Credenciales inválidas', 401);
  }

  // Generate token
  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  res.json({
    success: true,
    data: {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        company: user.company,
        createdAt: user.created_at,
      },
      token,
    },
  });
});

export const getCurrentUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await query(
    'SELECT id, email, first_name, last_name, role, company, avatar, created_at FROM users WHERE id = $1',
    [req.user?.id]
  );

  if (result.rows.length === 0) {
    throw new AppError('Usuario no encontrado', 404);
  }

  const user = result.rows[0];

  res.json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      role: user.role,
      company: user.company,
      avatar: user.avatar,
      createdAt: user.created_at,
    },
  });
});

export const updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { firstName, lastName, company, avatar } = req.body;

  const result = await query(
    `UPDATE users
     SET first_name = COALESCE($1, first_name),
         last_name = COALESCE($2, last_name),
         company = COALESCE($3, company),
         avatar = COALESCE($4, avatar),
         updated_at = NOW()
     WHERE id = $5
     RETURNING id, email, first_name, last_name, role, company, avatar, created_at`,
    [firstName, lastName, company, avatar, req.user?.id]
  );

  const user = result.rows[0];

  res.json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      role: user.role,
      company: user.company,
      avatar: user.avatar,
      createdAt: user.created_at,
    },
  });
});
