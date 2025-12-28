import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import pool from '../database/connection.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get all categories
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { department_id } = req.query;

    let query = `
      SELECT c.*, d.name as department_name, d.description as department_description
      FROM categories c
      LEFT JOIN departments d ON c.department_id = d.id
    `;
    const params = [];

    if (department_id) {
      query += ' WHERE c.department_id = ?';
      params.push(department_id);
    }

    query += ' ORDER BY c.name ASC';

    const [rows] = await pool.execute(query, params);

    const categories = rows.map(row => ({
      id: row.id,
      name: row.name,
      description: row.description,
      department_id: row.department_id,
      created_at: row.created_at,
      updated_at: row.updated_at,
      department: row.department_name ? {
        id: row.department_id,
        name: row.department_name,
        description: row.department_description
      } : null
    }));

    res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// Get category by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT c.*, d.name as department_name, d.description as department_description
       FROM categories c
       LEFT JOIN departments d ON c.department_id = d.id
       WHERE c.id = ?`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }

    const row = rows[0];
    res.json({
      id: row.id,
      name: row.name,
      description: row.description,
      department_id: row.department_id,
      created_at: row.created_at,
      updated_at: row.updated_at,
      department: row.department_name ? {
        id: row.department_id,
        name: row.department_name,
        description: row.department_description
      } : null
    });
  } catch (error) {
    console.error('Get category error:', error);
    res.status(500).json({ error: 'Failed to fetch category' });
  }
});

// Create category
router.post('/', authenticateToken, requireRole('admin', 'super_admin'), async (req, res) => {
  try {
    const { name, description, department_id } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Category name is required' });
    }

    const categoryId = uuidv4();

    await pool.execute(
      'INSERT INTO categories (id, name, description, department_id) VALUES (?, ?, ?, ?)',
      [categoryId, name, description || null, department_id || null]
    );

    const [rows] = await pool.execute(
      'SELECT * FROM categories WHERE id = ?',
      [categoryId]
    );

    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ error: 'Failed to create category' });
  }
});

// Update category
router.patch('/:id', authenticateToken, requireRole('admin', 'super_admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, department_id } = req.body;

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
    if (department_id !== undefined) {
      updates.push('department_id = ?');
      values.push(department_id);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    await pool.execute(
      `UPDATE categories SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    const [rows] = await pool.execute(
      'SELECT * FROM categories WHERE id = ?',
      [id]
    );

    res.json(rows[0]);
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ error: 'Failed to update category' });
  }
});

// Delete category
router.delete('/:id', authenticateToken, requireRole('admin', 'super_admin'), async (req, res) => {
  try {
    await pool.execute('DELETE FROM categories WHERE id = ?', [req.params.id]);
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

export default router;

