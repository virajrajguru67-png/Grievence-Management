import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import pool from '../database/connection.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Create escalation
router.post('/', authenticateToken, requireRole('handler', 'department_head', 'admin', 'super_admin'), async (req, res) => {
  try {
    const { grievance_id, escalated_from, escalated_to, reason } = req.body;

    if (!grievance_id || !escalated_from || !escalated_to || !reason) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Update grievance status
    await pool.execute(
      'UPDATE grievances SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      ['escalated', grievance_id]
    );

    // Create escalation record
    const escalationId = uuidv4();
    await pool.execute(
      `INSERT INTO escalations 
       (id, grievance_id, escalated_from, escalated_to, reason, escalated_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [escalationId, grievance_id, escalated_from, escalated_to, reason, req.user.id]
    );

    // Log activity
    await pool.execute(
      'INSERT INTO activity_logs (id, grievance_id, user_id, action, details) VALUES (?, ?, ?, ?, ?)',
      [
        uuidv4(),
        grievance_id,
        req.user.id,
        'grievance_escalated',
        JSON.stringify({ escalated_to, reason })
      ]
    );

    // Create notification
    await pool.execute(
      `INSERT INTO notifications (id, user_id, type, title, message, link)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        uuidv4(),
        escalated_to,
        'escalation',
        'Grievance Escalated',
        `A grievance has been escalated to you. Reason: ${reason}`,
        `/grievances/${grievance_id}`
      ]
    );

    // Get created escalation
    const [rows] = await pool.execute(
      `SELECT e.*,
       p1.full_name as escalated_from_name, p1.email as escalated_from_email,
       p2.full_name as escalated_to_name, p2.email as escalated_to_email,
       p3.full_name as escalated_by_name, p3.email as escalated_by_email
       FROM escalations e
       LEFT JOIN profiles p1 ON e.escalated_from = p1.id
       LEFT JOIN profiles p2 ON e.escalated_to = p2.id
       LEFT JOIN profiles p3 ON e.escalated_by = p3.id
       WHERE e.id = ?`,
      [escalationId]
    );

    const row = rows[0];
    res.status(201).json({
      id: row.id,
      grievance_id: row.grievance_id,
      escalated_from: row.escalated_from,
      escalated_to: row.escalated_to,
      reason: row.reason,
      escalated_by: row.escalated_by,
      created_at: row.created_at,
      resolved_at: row.resolved_at,
      escalated_from_user: row.escalated_from_name ? {
        id: row.escalated_from,
        full_name: row.escalated_from_name,
        email: row.escalated_from_email
      } : null,
      escalated_to_user: row.escalated_to_name ? {
        id: row.escalated_to,
        full_name: row.escalated_to_name,
        email: row.escalated_to_email
      } : null,
      escalated_by_user: row.escalated_by_name ? {
        id: row.escalated_by,
        full_name: row.escalated_by_name,
        email: row.escalated_by_email
      } : null
    });
  } catch (error) {
    console.error('Create escalation error:', error);
    res.status(500).json({ error: 'Failed to create escalation' });
  }
});

// Get escalations for a grievance
router.get('/grievance/:grievanceId', authenticateToken, async (req, res) => {
  try {
    const { grievanceId } = req.params;

    const [rows] = await pool.execute(
      `SELECT e.*,
       p1.full_name as escalated_from_name, p1.email as escalated_from_email,
       p2.full_name as escalated_to_name, p2.email as escalated_to_email,
       p3.full_name as escalated_by_name, p3.email as escalated_by_email
       FROM escalations e
       LEFT JOIN profiles p1 ON e.escalated_from = p1.id
       LEFT JOIN profiles p2 ON e.escalated_to = p2.id
       LEFT JOIN profiles p3 ON e.escalated_by = p3.id
       WHERE e.grievance_id = ?
       ORDER BY e.created_at DESC`,
      [grievanceId]
    );

    const escalations = rows.map(row => ({
      id: row.id,
      grievance_id: row.grievance_id,
      escalated_from: row.escalated_from,
      escalated_to: row.escalated_to,
      reason: row.reason,
      escalated_by: row.escalated_by,
      created_at: row.created_at,
      resolved_at: row.resolved_at,
      escalated_from_user: row.escalated_from_name ? {
        id: row.escalated_from,
        full_name: row.escalated_from_name,
        email: row.escalated_from_email
      } : null,
      escalated_to_user: row.escalated_to_name ? {
        id: row.escalated_to,
        full_name: row.escalated_to_name,
        email: row.escalated_to_email
      } : null,
      escalated_by_user: row.escalated_by_name ? {
        id: row.escalated_by,
        full_name: row.escalated_by_name,
        email: row.escalated_by_email
      } : null
    }));

    res.json(escalations);
  } catch (error) {
    console.error('Get escalations error:', error);
    res.status(500).json({ error: 'Failed to fetch escalations' });
  }
});

// Resolve escalation
router.patch('/:id/resolve', authenticateToken, requireRole('handler', 'department_head', 'admin', 'super_admin'), async (req, res) => {
  try {
    const { id } = req.params;

    await pool.execute(
      'UPDATE escalations SET resolved_at = CURRENT_TIMESTAMP WHERE id = ?',
      [id]
    );

    // Get escalation for grievance_id
    const [escalations] = await pool.execute(
      'SELECT grievance_id FROM escalations WHERE id = ?',
      [id]
    );

    if (escalations.length > 0) {
      await pool.execute(
        'INSERT INTO activity_logs (id, grievance_id, user_id, action) VALUES (?, ?, ?, ?)',
        [uuidv4(), escalations[0].grievance_id, req.user.id, 'escalation_resolved']
      );
    }

    const [rows] = await pool.execute(
      'SELECT * FROM escalations WHERE id = ?',
      [id]
    );

    res.json(rows[0]);
  } catch (error) {
    console.error('Resolve escalation error:', error);
    res.status(500).json({ error: 'Failed to resolve escalation' });
  }
});

export default router;

