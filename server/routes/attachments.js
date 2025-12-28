import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import pool from '../database/connection.js';
import { authenticateToken } from '../middleware/auth.js';
import multer from 'multer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760') // 10MB default
  }
});

const router = express.Router();

// Get attachments for a grievance
router.get('/grievance/:grievanceId', authenticateToken, async (req, res) => {
  try {
    const { grievanceId } = req.params;

    const [rows] = await pool.execute(
      `SELECT a.*, p.full_name as uploaded_by_name, p.email as uploaded_by_email
       FROM grievance_attachments a
       LEFT JOIN profiles p ON a.uploaded_by = p.id
       WHERE a.grievance_id = ?
       ORDER BY a.created_at DESC`,
      [grievanceId]
    );

    const attachments = rows.map(row => ({
      id: row.id,
      grievance_id: row.grievance_id,
      file_name: row.file_name,
      file_path: row.file_path,
      file_size: row.file_size,
      mime_type: row.mime_type,
      uploaded_by: row.uploaded_by,
      created_at: row.created_at,
      public_url: `/uploads/${row.file_path}`,
      uploaded_by_user: row.uploaded_by_name ? {
        id: row.uploaded_by,
        full_name: row.uploaded_by_name,
        email: row.uploaded_by_email
      } : null
    }));

    res.json(attachments);
  } catch (error) {
    console.error('Get attachments error:', error);
    res.status(500).json({ error: 'Failed to fetch attachments' });
  }
});

// Upload attachment
router.post('/', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { grievance_id } = req.body;

    if (!grievance_id) {
      return res.status(400).json({ error: 'Grievance ID is required' });
    }

    const attachmentId = uuidv4();
    const filePath = req.file.filename;

    await pool.execute(
      `INSERT INTO grievance_attachments 
       (id, grievance_id, file_name, file_path, file_size, mime_type, uploaded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        attachmentId,
        grievance_id,
        req.file.originalname,
        filePath,
        req.file.size,
        req.file.mimetype,
        req.user.id
      ]
    );

    // Log activity
    await pool.execute(
      'INSERT INTO activity_logs (id, grievance_id, user_id, action, details) VALUES (?, ?, ?, ?, ?)',
      [
        uuidv4(),
        grievance_id,
        req.user.id,
        'attachment_uploaded',
        JSON.stringify({
          file_name: req.file.originalname,
          file_size: req.file.size
        })
      ]
    );

    // Get created attachment
    const [rows] = await pool.execute(
      `SELECT a.*, p.full_name as uploaded_by_name, p.email as uploaded_by_email
       FROM grievance_attachments a
       LEFT JOIN profiles p ON a.uploaded_by = p.id
       WHERE a.id = ?`,
      [attachmentId]
    );

    const row = rows[0];
    res.status(201).json({
      id: row.id,
      grievance_id: row.grievance_id,
      file_name: row.file_name,
      file_path: row.file_path,
      file_size: row.file_size,
      mime_type: row.mime_type,
      uploaded_by: row.uploaded_by,
      created_at: row.created_at,
      public_url: `/uploads/${row.file_path}`,
      uploaded_by_user: row.uploaded_by_name ? {
        id: row.uploaded_by,
        full_name: row.uploaded_by_name,
        email: row.uploaded_by_email
      } : null
    });
  } catch (error) {
    console.error('Upload attachment error:', error);
    res.status(500).json({ error: 'Failed to upload attachment' });
  }
});

// Delete attachment
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Get attachment info
    const [attachments] = await pool.execute(
      'SELECT grievance_id, file_path FROM grievance_attachments WHERE id = ? AND uploaded_by = ?',
      [id, req.user.id]
    );

    if (attachments.length === 0) {
      return res.status(404).json({ error: 'Attachment not found' });
    }

    const attachment = attachments[0];

    // Delete file from filesystem
    const filePath = path.join(__dirname, '..', 'uploads', attachment.file_path);
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (fileError) {
      console.error('Error deleting file:', fileError);
    }

    // Delete database record
    await pool.execute(
      'DELETE FROM grievance_attachments WHERE id = ?',
      [id]
    );

    // Log activity
    await pool.execute(
      'INSERT INTO activity_logs (id, grievance_id, user_id, action) VALUES (?, ?, ?, ?)',
      [uuidv4(), attachment.grievance_id, req.user.id, 'attachment_deleted']
    );

    res.json({ message: 'Attachment deleted successfully' });
  } catch (error) {
    console.error('Delete attachment error:', error);
    res.status(500).json({ error: 'Failed to delete attachment' });
  }
});

export default router;

