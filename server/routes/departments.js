import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import pool from '../database/connection.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get all departments
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT d.*, p.full_name as head_name, p.email as head_email
       FROM departments d
       LEFT JOIN profiles p ON d.head_id = p.id
       ORDER BY d.name ASC`
    );

    const departments = rows.map(row => ({
      id: row.id,
      name: row.name,
      description: row.description,
      head_id: row.head_id,
      created_at: row.created_at,
      updated_at: row.updated_at,
      head: row.head_name ? {
        id: row.head_id,
        full_name: row.head_name,
        email: row.head_email
      } : null
    }));

    res.json(departments);
  } catch (error) {
    console.error('Get departments error:', error);
    res.status(500).json({ error: 'Failed to fetch departments' });
  }
});

// Get department by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT d.*, p.full_name as head_name, p.email as head_email
       FROM departments d
       LEFT JOIN profiles p ON d.head_id = p.id
       WHERE d.id = ?`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Department not found' });
    }

    const row = rows[0];
    res.json({
      id: row.id,
      name: row.name,
      description: row.description,
      head_id: row.head_id,
      created_at: row.created_at,
      updated_at: row.updated_at,
      head: row.head_name ? {
        id: row.head_id,
        full_name: row.head_name,
        email: row.head_email
      } : null
    });
  } catch (error) {
    console.error('Get department error:', error);
    res.status(500).json({ error: 'Failed to fetch department' });
  }
});

// Create department
router.post('/', authenticateToken, requireRole('admin', 'super_admin'), async (req, res) => {
  try {
    const { name, description, head_id } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Department name is required' });
    }

    const departmentId = uuidv4();

    await pool.execute(
      'INSERT INTO departments (id, name, description, head_id) VALUES (?, ?, ?, ?)',
      [departmentId, name, description || null, head_id || null]
    );

    const [rows] = await pool.execute(
      'SELECT * FROM departments WHERE id = ?',
      [departmentId]
    );

    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Create department error:', error);
    res.status(500).json({ error: 'Failed to create department' });
  }
});

// Update department
router.patch('/:id', authenticateToken, requireRole('admin', 'super_admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, head_id } = req.body;

    const updates = [];
    const values = [];

    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description);
    }
    if (head_id !== undefined) {
      updates.push('head_id = ?');
      values.push(head_id);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    await pool.execute(
      `UPDATE departments SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    const [rows] = await pool.execute(
      'SELECT * FROM departments WHERE id = ?',
      [id]
    );

    res.json(rows[0]);
  } catch (error) {
    console.error('Update department error:', error);
    res.status(500).json({ error: 'Failed to update department' });
  }
});

// Delete department
router.delete('/:id', authenticateToken, requireRole('admin', 'super_admin'), async (req, res) => {
  try {
    await pool.execute('DELETE FROM departments WHERE id = ?', [req.params.id]);
    res.json({ message: 'Department deleted successfully' });
  } catch (error) {
    console.error('Delete department error:', error);
    res.status(500).json({ error: 'Failed to delete department' });
  }
});

export default router;

