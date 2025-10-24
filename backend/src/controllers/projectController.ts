import { Response } from 'express';
import { query } from '../config/database';
import { AppError, asyncHandler } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

export const getAllProjects = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const offset = (page - 1) * limit;

  const result = await query(
    `SELECT * FROM projects
     WHERE created_by = $1
     ORDER BY created_at DESC
     LIMIT $2 OFFSET $3`,
    [req.user?.id, limit, offset]
  );

  const countResult = await query(
    'SELECT COUNT(*) FROM projects WHERE created_by = $1',
    [req.user?.id]
  );

  const total = parseInt(countResult.rows[0].count);

  res.json({
    success: true,
    data: {
      items: result.rows,
      total,
      page,
      limit,
      hasMore: offset + result.rows.length < total,
    },
  });
});

export const getProjectById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const result = await query('SELECT * FROM projects WHERE id = $1', [id]);

  if (result.rows.length === 0) {
    throw new AppError('Proyecto no encontrado', 404);
  }

  res.json({
    success: true,
    data: result.rows[0],
  });
});

export const createProject = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { name, description, client, location, startDate, endDate } = req.body;

  if (!name || !client || !location) {
    throw new AppError('Nombre, cliente y ubicación son requeridos', 400);
  }

  const result = await query(
    `INSERT INTO projects (name, description, client, location, start_date, end_date, created_by, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, 'draft')
     RETURNING *`,
    [name, description, client, location, startDate, endDate, req.user?.id]
  );

  res.status(201).json({
    success: true,
    data: result.rows[0],
  });
});

export const updateProject = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { name, description, client, location, status, startDate, endDate } = req.body;

  const result = await query(
    `UPDATE projects
     SET name = COALESCE($1, name),
         description = COALESCE($2, description),
         client = COALESCE($3, client),
         location = COALESCE($4, location),
         status = COALESCE($5, status),
         start_date = COALESCE($6, start_date),
         end_date = COALESCE($7, end_date),
         updated_at = NOW()
     WHERE id = $8
     RETURNING *`,
    [name, description, client, location, status, startDate, endDate, id]
  );

  if (result.rows.length === 0) {
    throw new AppError('Proyecto no encontrado', 404);
  }

  res.json({
    success: true,
    data: result.rows[0],
  });
});

export const deleteProject = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const result = await query('DELETE FROM projects WHERE id = $1 RETURNING id', [id]);

  if (result.rows.length === 0) {
    throw new AppError('Proyecto no encontrado', 404);
  }

  res.json({
    success: true,
    message: 'Proyecto eliminado exitosamente',
  });
});

export const getProjectStats = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const estimatesCount = await query(
    'SELECT COUNT(*) FROM estimates WHERE project_id = $1',
    [id]
  );

  const blueprintsCount = await query(
    'SELECT COUNT(*) FROM blueprints WHERE project_id = $1',
    [id]
  );

  const totalEstimate = await query(
    'SELECT SUM(total) as total FROM estimates WHERE project_id = $1 AND status = $2',
    [id, 'approved']
  );

  res.json({
    success: true,
    data: {
      estimates: parseInt(estimatesCount.rows[0].count),
      blueprints: parseInt(blueprintsCount.rows[0].count),
      totalEstimate: parseFloat(totalEstimate.rows[0].total || 0),
    },
  });
});
