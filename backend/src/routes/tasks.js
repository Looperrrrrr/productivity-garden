import { Router } from 'express';
import pool from '../db/pool.js';

const router = Router();

/**
 * POST /api/tasks/complete
 * Recibe una tarea completada y la persiste en PostgreSQL.
 *
 * Body esperado:
 * {
 *   "taskId": 1,
 *   "title": "Estudiar React hooks",
 *   "seedsEarned": 10
 * }
 */
router.post('/complete', async (req, res) => {
  const { taskId, title, seedsEarned = 10 } = req.body;

  if (!taskId || !title?.trim()) {
    return res.status(400).json({
      error: 'Se requieren taskId y title',
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO completed_tasks (task_id, title, seeds_earned)
       VALUES ($1, $2, $3)
       RETURNING id, task_id, title, seeds_earned, completed_at`,
      [taskId, title.trim(), seedsEarned]
    );

    const saved = result.rows[0];

    return res.status(201).json({
      message: 'Tarea completada registrada',
      data: {
        id: saved.id,
        taskId: saved.task_id,
        title: saved.title,
        seedsEarned: saved.seeds_earned,
        completedAt: saved.completed_at,
      },
    });
  } catch (err) {
    // Si PostgreSQL no está disponible aún, respondemos con modo degradado
    if (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND') {
      console.warn('PostgreSQL no disponible — respuesta en modo degradado');
      return res.status(202).json({
        message: 'Tarea recibida (BD no conectada aún)',
        data: { taskId, title: title.trim(), seedsEarned },
      });
    }

    // Tabla aún no creada
    if (err.code === '42P01') {
      console.warn('Tabla completed_tasks no existe — ejecuta init.sql');
      return res.status(202).json({
        message: 'Tarea recibida (esquema pendiente de migración)',
        data: { taskId, title: title.trim(), seedsEarned },
      });
    }

    console.error('Error al guardar tarea completada:', err);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

export default router;
