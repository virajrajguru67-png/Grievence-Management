import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import pool from '../database/connection.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get all users
router.get('/', authenticateToken, requireRole('admin', 'super_admin'), async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT p.*, d.name as department_name, d.description as department_description, ur.role
       FROM profiles p
       LEFT JOIN departments d ON p.department_id = d.id
       LEFT JOIN user_roles ur ON p.id = ur.user_id
       ORDER BY p.full_name ASC`
    );

    const users = rows.map(row => ({
      id: row.id,
      email: row.email,
      full_name: row.full_name,
      avatar_url: row.avatar_url,
      department_id: row.department_id,
      created_at: row.created_at,
      updated_at: row.updated_at,
      role: row.role || 'complainant',
      department: row.department_name ? {
        id: row.department_id,
        name: row.department_name,
        description: row.department_description
      } : null
    }));

    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get handlers - MUST be before /:id route
router.get('/handlers', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT p.*, d.name as department_name, d.description as department_description, ur.role
       FROM profiles p
       INNER JOIN user_roles ur ON p.id = ur.user_id
       LEFT JOIN departments d ON p.department_id = d.id
       WHERE ur.role IN ('handler', 'department_head', 'admin', 'super_admin')
       ORDER BY p.full_name ASC`
    );

    const handlers = rows.map(row => ({
      id: row.id,
      email: row.email,
      full_name: row.full_name,
      avatar_url: row.avatar_url,
      department_id: row.department_id,
      created_at: row.created_at,
      updated_at: row.updated_at,
      role: row.role,
      department: row.department_name ? {
        id: row.department_id,
        name: row.department_name,
        description: row.department_description
      } : null
    }));

    res.json(handlers);
  } catch (error) {
    console.error('Get handlers error:', error);
    res.status(500).json({ error: 'Failed to fetch handlers' });
  }
});

// Get user by ID
router.get('/:id', authenticateToken, requireRole('admin', 'super_admin'), async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT p.*, d.name as department_name, d.description as department_description, ur.role
       FROM profiles p
       LEFT JOIN departments d ON p.department_id = d.id
       LEFT JOIN user_roles ur ON p.id = ur.user_id
       WHERE p.id = ?`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const row = rows[0];
    res.json({
      id: row.id,
      email: row.email,
      full_name: row.full_name,
      avatar_url: row.avatar_url,
      department_id: row.department_id,
      created_at: row.created_at,
      updated_at: row.updated_at,
      role: row.role || 'complainant',
      department: row.department_name ? {
        id: row.department_id,
        name: row.department_name,
        description: row.department_description
      } : null
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Update user role
router.patch('/:id/role', authenticateToken, requireRole('admin', 'super_admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!role) {
      return res.status(400).json({ error: 'Role is required' });
    }

    // Check if user_roles record exists
    const [existing] = await pool.execute(
      'SELECT id FROM user_roles WHERE user_id = ?',
      [id]
    );

    if (existing.length > 0) {
      // Update existing role
      await pool.execute(
        'UPDATE user_roles SET role = ? WHERE user_id = ?',
        [role, id]
      );
    } else {
      // Create new role record if it doesn't exist
      await pool.execute(
        'INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, ?)',
        [uuidv4(), id, role]
      );
    }

    // Get updated role
    const [rows] = await pool.execute(
      'SELECT * FROM user_roles WHERE user_id = ?',
      [id]
    );

    res.json({ success: true, role: rows[0]?.role });
  } catch (error) {
    console.error('Update role error:', error);
    res.status(500).json({ error: 'Failed to update role' });
  }
});

// Update user profile
router.patch('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Users can only update their own profile unless they're admin
    const [roles] = await pool.execute(
      'SELECT role FROM user_roles WHERE user_id = ?',
      [req.user.id]
    );
    const userRole = roles[0]?.role || 'complainant';

    if (id !== req.user.id && !['admin', 'super_admin'].includes(userRole)) {
      return res.status(403).json({ error: 'You can only update your own profile' });
    }

    const allowedFields = ['full_name', 'avatar_url', 'department_id'];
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
      `UPDATE profiles SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    const [rows] = await pool.execute(
      'SELECT * FROM profiles WHERE id = ?',
      [id]
    );

    res.json(rows[0]);
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

export default router;

