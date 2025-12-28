import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import pool from '../database/connection.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get comments for a grievance
router.get('/grievance/:grievanceId', authenticateToken, async (req, res) => {
  try {
    const { grievanceId } = req.params;

    // Get user role
    const [roles] = await pool.execute(
      'SELECT role FROM user_roles WHERE user_id = ?',
      [req.user.id]
    );
    const userRole = roles[0]?.role || 'complainant';

    let query = `
      SELECT c.*, p.full_name as created_by_name, p.email as created_by_email
      FROM grievance_comments c
      LEFT JOIN profiles p ON c.created_by = p.id
      WHERE c.grievance_id = ?
    `;
    const params = [grievanceId];

    // If user is not handler/admin, only show public comments
    if (!['handler', 'department_head', 'admin', 'super_admin'].includes(userRole)) {
      query += ' AND c.is_internal = 0';
    }

    query += ' ORDER BY c.created_at ASC';

    const [rows] = await pool.execute(query, params);

    const comments = rows.map(row => ({
      id: row.id,
      grievance_id: row.grievance_id,
      comment: row.comment,
      is_internal: Boolean(row.is_internal),
      created_by: row.created_by,
      created_at: row.created_at,
      updated_at: row.updated_at,
      created_by_user: row.created_by_name ? {
        id: row.created_by,
        full_name: row.created_by_name,
        email: row.created_by_email
      } : null
    }));

    res.json(comments);
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
});

// Create comment
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { grievance_id, comment, is_internal } = req.body;

    if (!grievance_id || !comment) {
      return res.status(400).json({ error: 'Grievance ID and comment are required' });
    }

    const commentId = uuidv4();

    await pool.execute(
      'INSERT INTO grievance_comments (id, grievance_id, comment, is_internal, created_by) VALUES (?, ?, ?, ?, ?)',
      [commentId, grievance_id, comment, is_internal || false, req.user.id]
    );

    // Log activity
    await pool.execute(
      'INSERT INTO activity_logs (id, grievance_id, user_id, action, details) VALUES (?, ?, ?, ?, ?)',
      [uuidv4(), grievance_id, req.user.id, 'comment_added', JSON.stringify({ is_internal: is_internal || false })]
    );

    // Create notification for complainant if public comment
    if (!is_internal) {
      const [grievances] = await pool.execute(
        'SELECT complainant_id FROM grievances WHERE id = ?',
        [grievance_id]
      );

      if (grievances.length > 0 && grievances[0].complainant_id !== req.user.id) {
        await pool.execute(
          `INSERT INTO notifications (id, user_id, type, title, message, link) 
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            uuidv4(),
            grievances[0].complainant_id,
            'comment',
            'New Comment on Your Grievance',
            'A new comment has been added to your grievance.',
            `/grievances/${grievance_id}`
          ]
        );
      }
    }

    // Get created comment
    const [rows] = await pool.execute(
      `SELECT c.*, p.full_name as created_by_name, p.email as created_by_email
       FROM grievance_comments c
       LEFT JOIN profiles p ON c.created_by = p.id
       WHERE c.id = ?`,
      [commentId]
    );

    const row = rows[0];
    res.status(201).json({
      id: row.id,
      grievance_id: row.grievance_id,
      comment: row.comment,
      is_internal: Boolean(row.is_internal),
      created_by: row.created_by,
      created_at: row.created_at,
      updated_at: row.updated_at,
      created_by_user: row.created_by_name ? {
        id: row.created_by,
        full_name: row.created_by_name,
        email: row.created_by_email
      } : null
    });
  } catch (error) {
    console.error('Create comment error:', error);
    res.status(500).json({ error: 'Failed to create comment' });
  }
});

// Update comment
router.patch('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { comment } = req.body;

    if (!comment) {
      return res.status(400).json({ error: 'Comment text is required' });
    }

    await pool.execute(
      'UPDATE grievance_comments SET comment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND created_by = ?',
      [comment, id, req.user.id]
    );

    // Get grievance_id for activity log
    const [comments] = await pool.execute(
      'SELECT grievance_id FROM grievance_comments WHERE id = ?',
      [id]
    );

    if (comments.length > 0) {
      await pool.execute(
        'INSERT INTO activity_logs (id, grievance_id, user_id, action) VALUES (?, ?, ?, ?)',
        [uuidv4(), comments[0].grievance_id, req.user.id, 'comment_updated']
      );
    }

    // Get updated comment
    const [rows] = await pool.execute(
      `SELECT c.*, p.full_name as created_by_name, p.email as created_by_email
       FROM grievance_comments c
       LEFT JOIN profiles p ON c.created_by = p.id
       WHERE c.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    const row = rows[0];
    res.json({
      id: row.id,
      grievance_id: row.grievance_id,
      comment: row.comment,
      is_internal: Boolean(row.is_internal),
      created_by: row.created_by,
      created_at: row.created_at,
      updated_at: row.updated_at,
      created_by_user: row.created_by_name ? {
        id: row.created_by,
        full_name: row.created_by_name,
        email: row.created_by_email
      } : null
    });
  } catch (error) {
    console.error('Update comment error:', error);
    res.status(500).json({ error: 'Failed to update comment' });
  }
});

// Delete comment
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Get grievance_id for activity log
    const [comments] = await pool.execute(
      'SELECT grievance_id FROM grievance_comments WHERE id = ? AND created_by = ?',
      [id, req.user.id]
    );

    if (comments.length === 0) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    await pool.execute(
      'DELETE FROM grievance_comments WHERE id = ? AND created_by = ?',
      [id, req.user.id]
    );

    await pool.execute(
      'INSERT INTO activity_logs (id, grievance_id, user_id, action) VALUES (?, ?, ?, ?)',
      [uuidv4(), comments[0].grievance_id, req.user.id, 'comment_deleted']
    );

    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({ error: 'Failed to delete comment' });
  }
});

export default router;

