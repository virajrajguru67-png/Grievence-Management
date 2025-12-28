import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import pool from '../database/connection.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Generate ticket number
function generateTicketNumber() {
  const date = new Date().toISOString().split('T')[0].replace(/-/g, '');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `GRV-${date}-${random}`;
}

// Get all grievances
router.get('/', authenticateToken, async (req, res) => {
  try {
    const {
      status,
      priority,
      category_id,
      department_id,
      assigned_to,
      complainant_id,
      search
    } = req.query;

    let query = `
      SELECT 
        g.*,
        c.name as category_name,
        c.description as category_description,
        d.name as department_name,
        d.description as department_description,
        p1.full_name as complainant_name,
        p1.email as complainant_email,
        p2.full_name as assigned_user_name,
        p2.email as assigned_user_email
      FROM grievances g
      LEFT JOIN categories c ON g.category_id = c.id
      LEFT JOIN departments d ON g.department_id = d.id
      LEFT JOIN profiles p1 ON g.complainant_id = p1.id
      LEFT JOIN profiles p2 ON g.assigned_to = p2.id
      WHERE 1=1
    `;
    const params = [];

    // Apply filters based on user role
    const [roles] = await pool.execute(
      'SELECT role FROM user_roles WHERE user_id = ?',
      [req.user.id]
    );
    const userRole = roles[0]?.role || 'complainant';

    if (userRole === 'complainant') {
      query += ' AND g.complainant_id = ?';
      params.push(req.user.id);
    } else if (['handler', 'department_head'].includes(userRole)) {
      query += ' AND (g.assigned_to = ? OR g.complainant_id = ?)';
      params.push(req.user.id, req.user.id);
    }

    if (status) {
      query += ' AND g.status = ?';
      params.push(status);
    }
    if (priority) {
      query += ' AND g.priority = ?';
      params.push(priority);
    }
    if (category_id) {
      query += ' AND g.category_id = ?';
      params.push(category_id);
    }
    if (department_id) {
      query += ' AND g.department_id = ?';
      params.push(department_id);
    }
    if (assigned_to) {
      query += ' AND g.assigned_to = ?';
      params.push(assigned_to);
    }
    if (complainant_id) {
      query += ' AND g.complainant_id = ?';
      params.push(complainant_id);
    }
    if (search) {
      query += ' AND (g.subject LIKE ? OR g.description LIKE ? OR g.ticket_number LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += ' ORDER BY g.created_at DESC';

    const [rows] = await pool.execute(query, params);

    // Format response
    const grievances = rows.map(row => ({
      id: row.id,
      ticket_number: row.ticket_number,
      subject: row.subject,
      description: row.description,
      category_id: row.category_id,
      department_id: row.department_id,
      priority: row.priority,
      status: row.status,
      complainant_id: row.complainant_id,
      assigned_to: row.assigned_to,
      is_anonymous: Boolean(row.is_anonymous),
      created_at: row.created_at,
      updated_at: row.updated_at,
      resolved_at: row.resolved_at,
      closed_at: row.closed_at,
      category: row.category_name ? {
        id: row.category_id,
        name: row.category_name,
        description: row.category_description
      } : null,
      department: row.department_name ? {
        id: row.department_id,
        name: row.department_name,
        description: row.department_description
      } : null,
      complainant: row.complainant_name ? {
        id: row.complainant_id,
        full_name: row.complainant_name,
        email: row.complainant_email
      } : null,
      assigned_user: row.assigned_user_name ? {
        id: row.assigned_to,
        full_name: row.assigned_user_name,
        email: row.assigned_user_email
      } : null
    }));

    res.json(grievances);
  } catch (error) {
    console.error('Get grievances error:', error);
    res.status(500).json({ error: 'Failed to fetch grievances' });
  }
});

// Get grievance by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT 
        g.*,
        c.name as category_name,
        c.description as category_description,
        d.name as department_name,
        d.description as department_description,
        p1.full_name as complainant_name,
        p1.email as complainant_email,
        p2.full_name as assigned_user_name,
        p2.email as assigned_user_email
      FROM grievances g
      LEFT JOIN categories c ON g.category_id = c.id
      LEFT JOIN departments d ON g.department_id = d.id
      LEFT JOIN profiles p1 ON g.complainant_id = p1.id
      LEFT JOIN profiles p2 ON g.assigned_to = p2.id
      WHERE g.id = ?`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Grievance not found' });
    }

    const row = rows[0];
    const grievance = {
      id: row.id,
      ticket_number: row.ticket_number,
      subject: row.subject,
      description: row.description,
      category_id: row.category_id,
      department_id: row.department_id,
      priority: row.priority,
      status: row.status,
      complainant_id: row.complainant_id,
      assigned_to: row.assigned_to,
      is_anonymous: Boolean(row.is_anonymous),
      created_at: row.created_at,
      updated_at: row.updated_at,
      resolved_at: row.resolved_at,
      closed_at: row.closed_at,
      category: row.category_name ? {
        id: row.category_id,
        name: row.category_name,
        description: row.category_description
      } : null,
      department: row.department_name ? {
        id: row.department_id,
        name: row.department_name,
        description: row.department_description
      } : null,
      complainant: row.complainant_name ? {
        id: row.complainant_id,
        full_name: row.complainant_name,
        email: row.complainant_email
      } : null,
      assigned_user: row.assigned_user_name ? {
        id: row.assigned_to,
        full_name: row.assigned_user_name,
        email: row.assigned_user_email
      } : null
    };

    res.json(grievance);
  } catch (error) {
    console.error('Get grievance error:', error);
    res.status(500).json({ error: 'Failed to fetch grievance' });
  }
});

// Create grievance
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      subject,
      description,
      category_id,
      department_id,
      priority,
      is_anonymous
    } = req.body;

    if (!subject || !description || !category_id || !department_id) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const grievanceId = uuidv4();
    const ticketNumber = generateTicketNumber();

    await pool.execute(
      `INSERT INTO grievances 
      (id, ticket_number, subject, description, category_id, department_id, priority, status, complainant_id, is_anonymous)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'submitted', ?, ?)`,
      [grievanceId, ticketNumber, subject, description, category_id, department_id, priority || 'medium', req.user.id, is_anonymous || false]
    );

    // Log activity
    await pool.execute(
      'INSERT INTO activity_logs (id, grievance_id, user_id, action, details) VALUES (?, ?, ?, ?, ?)',
      [uuidv4(), grievanceId, req.user.id, 'grievance_created', JSON.stringify({ ticket_number: ticketNumber })]
    );

    // Create SLA tracking
    try {
      // Get SLA configuration
      const [slaConfigs] = await pool.execute(
        `SELECT * FROM sla_configurations 
         WHERE (category_id = ? OR category_id IS NULL)
         AND (department_id = ? OR department_id IS NULL)
         AND priority = ?
         ORDER BY category_id DESC, department_id DESC
         LIMIT 1`,
        [category_id, department_id, priority || 'medium']
      );

      if (slaConfigs.length > 0) {
        const config = slaConfigs[0];
        const now = new Date();
        const responseDeadline = new Date(now.getTime() + config.response_time_hours * 60 * 60 * 1000);
        const resolutionDeadline = new Date(now.getTime() + config.resolution_time_hours * 60 * 60 * 1000);

        await pool.execute(
          `INSERT INTO sla_tracking 
           (id, grievance_id, response_deadline, resolution_deadline)
           VALUES (?, ?, ?, ?)`,
          [uuidv4(), grievanceId, responseDeadline, resolutionDeadline]
        );
      }
    } catch (slaError) {
      console.error('Error creating SLA tracking:', slaError);
      // Don't fail grievance creation if SLA tracking fails
    }

    // Get created grievance
    const [rows] = await pool.execute(
      'SELECT * FROM grievances WHERE id = ?',
      [grievanceId]
    );

    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Create grievance error:', error);
    res.status(500).json({ error: 'Failed to create grievance' });
  }
});

// Update grievance
router.patch('/:id', authenticateToken, requireRole('handler', 'department_head', 'admin', 'super_admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const allowedFields = ['subject', 'description', 'category_id', 'department_id', 'priority', 'status', 'assigned_to'];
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
      `UPDATE grievances SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Get updated grievance
    const [rows] = await pool.execute(
      'SELECT * FROM grievances WHERE id = ?',
      [id]
    );

    res.json(rows[0]);
  } catch (error) {
    console.error('Update grievance error:', error);
    res.status(500).json({ error: 'Failed to update grievance' });
  }
});

export default router;

