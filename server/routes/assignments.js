import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import pool from '../database/connection.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Assign grievance
router.post('/', authenticateToken, requireRole('handler', 'department_head', 'admin', 'super_admin'), async (req, res) => {
  try {
    const { grievance_id, assigned_to, notes } = req.body;

    if (!grievance_id || !assigned_to) {
      return res.status(400).json({ error: 'Grievance ID and assigned_to are required' });
    }

    // Update grievance
    await pool.execute(
      'UPDATE grievances SET assigned_to = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [assigned_to, grievance_id]
    );

    // Create assignment record
    const assignmentId = uuidv4();
    await pool.execute(
      `INSERT INTO grievance_assignments 
       (id, grievance_id, assigned_to, assigned_by, notes)
       VALUES (?, ?, ?, ?, ?)`,
      [assignmentId, grievance_id, assigned_to, req.user.id, notes || null]
    );

    // Log activity
    await pool.execute(
      'INSERT INTO activity_logs (id, grievance_id, user_id, action, details) VALUES (?, ?, ?, ?, ?)',
      [
        uuidv4(),
        grievance_id,
        req.user.id,
        'grievance_assigned',
        JSON.stringify({ assigned_to, notes })
      ]
    );

    // Create notification
    await pool.execute(
      `INSERT INTO notifications (id, user_id, type, title, message, link)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        uuidv4(),
        assigned_to,
        'assignment',
        'New Grievance Assigned',
        'A new grievance has been assigned to you.',
        `/grievances/${grievance_id}`
      ]
    );

    // Get assignment
    const [rows] = await pool.execute(
      `SELECT a.*, 
       p1.full_name as assigned_to_name, p1.email as assigned_to_email,
       p2.full_name as assigned_by_name, p2.email as assigned_by_email
       FROM grievance_assignments a
       LEFT JOIN profiles p1 ON a.assigned_to = p1.id
       LEFT JOIN profiles p2 ON a.assigned_by = p2.id
       WHERE a.id = ?`,
      [assignmentId]
    );

    const row = rows[0];
    res.status(201).json({
      id: row.id,
      grievance_id: row.grievance_id,
      assigned_to: row.assigned_to,
      assigned_by: row.assigned_by,
      assigned_at: row.assigned_at,
      unassigned_at: row.unassigned_at,
      notes: row.notes,
      assigned_to_user: row.assigned_to_name ? {
        id: row.assigned_to,
        full_name: row.assigned_to_name,
        email: row.assigned_to_email
      } : null,
      assigned_by_user: row.assigned_by_name ? {
        id: row.assigned_by,
        full_name: row.assigned_by_name,
        email: row.assigned_by_email
      } : null
    });
  } catch (error) {
    console.error('Assign grievance error:', error);
    res.status(500).json({ error: 'Failed to assign grievance' });
  }
});

// Unassign grievance
router.patch('/:grievanceId/unassign', authenticateToken, requireRole('handler', 'department_head', 'admin', 'super_admin'), async (req, res) => {
  try {
    const { grievanceId } = req.params;

    // Update assignment record
    await pool.execute(
      'UPDATE grievance_assignments SET unassigned_at = CURRENT_TIMESTAMP WHERE grievance_id = ? AND unassigned_at IS NULL',
      [grievanceId]
    );

    // Update grievance
    await pool.execute(
      'UPDATE grievances SET assigned_to = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [grievanceId]
    );

    // Log activity
    await pool.execute(
      'INSERT INTO activity_logs (id, grievance_id, user_id, action) VALUES (?, ?, ?, ?)',
      [uuidv4(), grievanceId, req.user.id, 'grievance_unassigned']
    );

    res.json({ message: 'Grievance unassigned successfully' });
  } catch (error) {
    console.error('Unassign grievance error:', error);
    res.status(500).json({ error: 'Failed to unassign grievance' });
  }
});

// Get assignment history
router.get('/grievance/:grievanceId', authenticateToken, async (req, res) => {
  try {
    const { grievanceId } = req.params;

    const [rows] = await pool.execute(
      `SELECT a.*,
       p1.full_name as assigned_to_name, p1.email as assigned_to_email,
       p2.full_name as assigned_by_name, p2.email as assigned_by_email
       FROM grievance_assignments a
       LEFT JOIN profiles p1 ON a.assigned_to = p1.id
       LEFT JOIN profiles p2 ON a.assigned_by = p2.id
       WHERE a.grievance_id = ?
       ORDER BY a.assigned_at DESC`,
      [grievanceId]
    );

    const assignments = rows.map(row => ({
      id: row.id,
      grievance_id: row.grievance_id,
      assigned_to: row.assigned_to,
      assigned_by: row.assigned_by,
      assigned_at: row.assigned_at,
      unassigned_at: row.unassigned_at,
      notes: row.notes,
      assigned_to_user: row.assigned_to_name ? {
        id: row.assigned_to,
        full_name: row.assigned_to_name,
        email: row.assigned_to_email
      } : null,
      assigned_by_user: row.assigned_by_name ? {
        id: row.assigned_by,
        full_name: row.assigned_by_name,
        email: row.assigned_by_email
      } : null
    }));

    res.json(assignments);
  } catch (error) {
    console.error('Get assignment history error:', error);
    res.status(500).json({ error: 'Failed to fetch assignment history' });
  }
});

// Get handlers by department
router.get('/handlers/department/:departmentId', authenticateToken, async (req, res) => {
  try {
    const { departmentId } = req.params;

    const [rows] = await pool.execute(
      `SELECT p.*, ur.role
       FROM profiles p
       INNER JOIN user_roles ur ON p.id = ur.user_id
       WHERE p.department_id = ? AND ur.role IN ('handler', 'department_head')
       ORDER BY p.full_name ASC`,
      [departmentId]
    );

    const handlers = rows.map(row => ({
      id: row.id,
      email: row.email,
      full_name: row.full_name,
      avatar_url: row.avatar_url,
      department_id: row.department_id,
      role: row.role
    }));

    res.json(handlers);
  } catch (error) {
    console.error('Get handlers error:', error);
    res.status(500).json({ error: 'Failed to fetch handlers' });
  }
});

export default router;

