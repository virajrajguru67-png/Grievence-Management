import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import pool from '../database/connection.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get all SLA configurations
router.get('/configs', authenticateToken, requireRole('admin', 'super_admin'), async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT s.*, c.name as category_name, d.name as department_name
       FROM sla_configurations s
       LEFT JOIN categories c ON s.category_id = c.id
       LEFT JOIN departments d ON s.department_id = d.id
       ORDER BY s.priority ASC`
    );

    const configs = rows.map(row => ({
      id: row.id,
      category_id: row.category_id,
      department_id: row.department_id,
      priority: row.priority,
      response_time_hours: row.response_time_hours,
      resolution_time_hours: row.resolution_time_hours,
      created_at: row.created_at,
      updated_at: row.updated_at,
      category: row.category_name ? {
        id: row.category_id,
        name: row.category_name
      } : null,
      department: row.department_name ? {
        id: row.department_id,
        name: row.department_name
      } : null
    }));

    res.json(configs);
  } catch (error) {
    console.error('Get SLA configs error:', error);
    res.status(500).json({ error: 'Failed to fetch SLA configurations' });
  }
});

// Create SLA configuration
router.post('/configs', authenticateToken, requireRole('admin', 'super_admin'), async (req, res) => {
  try {
    const { category_id, department_id, priority, response_time_hours, resolution_time_hours } = req.body;

    if (!priority || !response_time_hours || !resolution_time_hours) {
      return res.status(400).json({ error: 'Priority, response_time_hours, and resolution_time_hours are required' });
    }

    const configId = uuidv4();

    await pool.execute(
      `INSERT INTO sla_configurations 
       (id, category_id, department_id, priority, response_time_hours, resolution_time_hours)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [configId, category_id || null, department_id || null, priority, response_time_hours, resolution_time_hours]
    );

    const [rows] = await pool.execute(
      'SELECT * FROM sla_configurations WHERE id = ?',
      [configId]
    );

    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Create SLA config error:', error);
    res.status(500).json({ error: 'Failed to create SLA configuration' });
  }
});

// Update SLA configuration
router.patch('/configs/:id', authenticateToken, requireRole('admin', 'super_admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const allowedFields = ['category_id', 'department_id', 'priority', 'response_time_hours', 'resolution_time_hours'];
    const updateFields = [];
    const updateValues = [];

    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        updateFields.push(`${field} = ?`);
        updateValues.push(updates[field]);
      }
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    updateFields.push('updated_at = CURRENT_TIMESTAMP');
    updateValues.push(id);

    await pool.execute(
      `UPDATE sla_configurations SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    const [rows] = await pool.execute(
      'SELECT * FROM sla_configurations WHERE id = ?',
      [id]
    );

    res.json(rows[0]);
  } catch (error) {
    console.error('Update SLA config error:', error);
    res.status(500).json({ error: 'Failed to update SLA configuration' });
  }
});

// Get SLA tracking for a grievance
router.get('/tracking/:grievanceId', authenticateToken, async (req, res) => {
  try {
    const { grievanceId } = req.params;

    const [rows] = await pool.execute(
      'SELECT * FROM sla_tracking WHERE grievance_id = ?',
      [grievanceId]
    );

    if (rows.length === 0) {
      return res.json(null);
    }

    const tracking = rows[0];
    const now = new Date();
    const responseDeadline = new Date(tracking.response_deadline);
    const resolutionDeadline = new Date(tracking.resolution_deadline);

    res.json({
      ...tracking,
      response_met: Boolean(tracking.response_met),
      resolution_met: Boolean(tracking.resolution_met),
      response_overdue: now > responseDeadline && !tracking.response_met,
      resolution_overdue: now > resolutionDeadline && !tracking.resolution_met,
      response_time_remaining: Math.max(0, responseDeadline.getTime() - now.getTime()),
      resolution_time_remaining: Math.max(0, resolutionDeadline.getTime() - now.getTime())
    });
  } catch (error) {
    console.error('Get SLA tracking error:', error);
    res.status(500).json({ error: 'Failed to fetch SLA tracking' });
  }
});

// Check SLA violations
router.get('/violations', authenticateToken, requireRole('admin', 'super_admin'), async (req, res) => {
  try {
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

    // Check response deadline violations
    const [responseViolations] = await pool.execute(
      `SELECT s.*, g.ticket_number, g.subject
       FROM sla_tracking s
       INNER JOIN grievances g ON s.grievance_id = g.id
       WHERE s.response_deadline < ? AND s.response_met IS NULL`,
      [now]
    );

    // Check resolution deadline violations
    const [resolutionViolations] = await pool.execute(
      `SELECT s.*, g.ticket_number, g.subject
       FROM sla_tracking s
       INNER JOIN grievances g ON s.grievance_id = g.id
       WHERE s.resolution_deadline < ? AND s.resolution_met IS NULL`,
      [now]
    );

    res.json({
      response_violations: responseViolations,
      resolution_violations: resolutionViolations
    });
  } catch (error) {
    console.error('Check violations error:', error);
    res.status(500).json({ error: 'Failed to check SLA violations' });
  }
});

// Mark response as met
router.patch('/tracking/:grievanceId/response', authenticateToken, requireRole('handler', 'department_head', 'admin', 'super_admin'), async (req, res) => {
  try {
    const { grievanceId } = req.params;

    await pool.execute(
      'UPDATE sla_tracking SET response_met = 1, updated_at = CURRENT_TIMESTAMP WHERE grievance_id = ?',
      [grievanceId]
    );

    const [rows] = await pool.execute(
      'SELECT * FROM sla_tracking WHERE grievance_id = ?',
      [grievanceId]
    );

    res.json(rows[0]);
  } catch (error) {
    console.error('Mark response met error:', error);
    res.status(500).json({ error: 'Failed to mark response as met' });
  }
});

// Mark resolution as met
router.patch('/tracking/:grievanceId/resolution', authenticateToken, requireRole('handler', 'department_head', 'admin', 'super_admin'), async (req, res) => {
  try {
    const { grievanceId } = req.params;

    await pool.execute(
      'UPDATE sla_tracking SET resolution_met = 1, updated_at = CURRENT_TIMESTAMP WHERE grievance_id = ?',
      [grievanceId]
    );

    const [rows] = await pool.execute(
      'SELECT * FROM sla_tracking WHERE grievance_id = ?',
      [grievanceId]
    );

    res.json(rows[0]);
  } catch (error) {
    console.error('Mark resolution met error:', error);
    res.status(500).json({ error: 'Failed to mark resolution as met' });
  }
});

export default router;

