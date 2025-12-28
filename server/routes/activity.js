import express from 'express';
import pool from '../database/connection.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get activity logs for a grievance
router.get('/grievance/:grievanceId', authenticateToken, async(req, res) => {
    try {
        const { grievanceId } = req.params;

        const [rows] = await pool.execute(
            `SELECT a.*, p.full_name as user_name, p.email as user_email
       FROM activity_logs a
       LEFT JOIN profiles p ON a.user_id = p.id
       WHERE a.grievance_id = ?
       ORDER BY a.created_at DESC`, [grievanceId]
        );

        const activities = rows.map(row => ({
            id: row.id,
            grievance_id: row.grievance_id,
            user_id: row.user_id,
            action: row.action,
            details: row.details ? JSON.parse(row.details) : null,
            created_at: row.created_at,
            user: row.user_name ? {
                id: row.user_id,
                full_name: row.user_name,
                email: row.user_email
            } : null
        }));

        res.json(activities);
    } catch (error) {
        console.error('Get activity logs error:', error);
        res.status(500).json({ error: 'Failed to fetch activity logs' });
    }
});

// Get activity logs for current user
router.get('/user', authenticateToken, async(req, res) => {
    try {
        const { limit = 50 } = req.query;

        const [rows] = await pool.execute(
            `SELECT a.*, g.ticket_number, g.subject
       FROM activity_logs a
       LEFT JOIN grievances g ON a.grievance_id = g.id
       WHERE a.user_id = ?
       ORDER BY a.created_at DESC
       LIMIT ?`, [req.user.id, parseInt(limit)]
        );

        const activities = rows.map(row => ({
            id: row.id,
            grievance_id: row.grievance_id,
            user_id: row.user_id,
            action: row.action,
            details: row.details ? JSON.parse(row.details) : null,
            created_at: row.created_at,
            grievance: row.ticket_number ? {
                ticket_number: row.ticket_number,
                subject: row.subject
            } : null
        }));

        res.json(activities);
    } catch (error) {
        console.error('Get user activity logs error:', error);
        res.status(500).json({ error: 'Failed to fetch activity logs' });
    }
});

// Get all activity logs (admin only)
router.get('/', authenticateToken, requireRole('admin', 'super_admin'), async(req, res) => {
    try {
        const {
            user_id,
            grievance_id,
            action,
            start_date,
            end_date,
            limit = 100
        } = req.query;

        let query = `
      SELECT a.*, p.full_name as user_name, p.email as user_email,
             g.ticket_number, g.subject
      FROM activity_logs a
      LEFT JOIN profiles p ON a.user_id = p.id
      LEFT JOIN grievances g ON a.grievance_id = g.id
      WHERE 1=1
    `;
        const params = [];

        if (user_id) {
            query += ' AND a.user_id = ?';
            params.push(user_id);
        }
        if (grievance_id) {
            query += ' AND a.grievance_id = ?';
            params.push(grievance_id);
        }
        if (action) {
            query += ' AND a.action = ?';
            params.push(action);
        }
        if (start_date) {
            query += ' AND a.created_at >= ?';
            params.push(start_date);
        }
        if (end_date) {
            query += ' AND a.created_at <= ?';
            params.push(end_date);
        }

        query += ' ORDER BY a.created_at DESC LIMIT ?';
        params.push(parseInt(limit));

        const [rows] = await pool.execute(query, params);

        const activities = rows.map(row => ({
            id: row.id,
            grievance_id: row.grievance_id,
            user_id: row.user_id,
            action: row.action,
            details: row.details ? JSON.parse(row.details) : null,
            created_at: row.created_at,
            user: row.user_name ? {
                id: row.user_id,
                full_name: row.user_name,
                email: row.user_email
            } : null,
            grievance: row.ticket_number ? {
                ticket_number: row.ticket_number,
                subject: row.subject
            } : null
        }));

        res.json(activities);
    } catch (error) {
        console.error('Get all activity logs error:', error);
        res.status(500).json({ error: 'Failed to fetch activity logs' });
    }
});

export default router;