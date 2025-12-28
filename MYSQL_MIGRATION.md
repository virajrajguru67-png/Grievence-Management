# MySQL Migration Guide

This project has been migrated from Supabase (PostgreSQL) to MySQL with a Node.js/Express backend API.

## Architecture Changes

### Before (Supabase)
- Frontend directly connected to Supabase
- Supabase Auth for authentication
- Supabase Storage for file uploads
- Supabase Realtime for notifications

### After (MySQL)
- Frontend connects to Express API
- Custom JWT authentication
- Local file storage (can be changed to S3, etc.)
- Polling/WebSocket for notifications (to be implemented)

## Setup Instructions

### 1. Install MySQL

Install MySQL 8.0+ on your system:
- **Windows**: Download from [MySQL Downloads](https://dev.mysql.com/downloads/mysql/)
- **macOS**: `brew install mysql`
- **Linux**: `sudo apt-get install mysql-server`

### 2. Create Database

```bash
mysql -u root -p
```

Then run:
```sql
CREATE DATABASE grievance_management;
```

Or use the schema file:
```bash
mysql -u root -p < server/database/schema.sql
```

### 3. Setup Backend Server

```bash
cd gr-management/server
npm install
```

Create `.env` file:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=grievance_management

JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d

PORT=3001
NODE_ENV=development

MAX_FILE_SIZE=10485760
UPLOAD_DIR=./uploads

CORS_ORIGIN=http://localhost:8080
```

### 4. Start Backend Server

```bash
npm run dev
```

The server will run on `http://localhost:3001`

### 5. Update Frontend Environment

Create `.env` file in `gr-management` root:
```env
VITE_API_URL=http://localhost:3001/api
```

### 6. Start Frontend

```bash
cd gr-management
npm install
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create account
- `POST /api/auth/signin` - Sign in
- `GET /api/auth/me` - Get current user

### Grievances
- `GET /api/grievances` - List grievances
- `GET /api/grievances/:id` - Get grievance
- `POST /api/grievances` - Create grievance
- `PATCH /api/grievances/:id` - Update grievance

### Departments
- `GET /api/departments` - List departments
- `GET /api/departments/:id` - Get department
- `POST /api/departments` - Create department (admin)
- `PATCH /api/departments/:id` - Update department (admin)
- `DELETE /api/departments/:id` - Delete department (admin)

### Categories
- `GET /api/categories` - List categories
- `GET /api/categories/:id` - Get category
- `POST /api/categories` - Create category (admin)
- `PATCH /api/categories/:id` - Update category (admin)
- `DELETE /api/categories/:id` - Delete category (admin)

## Authentication

The API uses JWT tokens. After signing in, the token is stored in localStorage and sent with each request in the `Authorization` header:

```
Authorization: Bearer <token>
```

## File Uploads

Files are stored in `server/uploads/` directory. To serve them, the server exposes `/uploads` endpoint.

For production, consider:
- Using AWS S3
- Using Cloudinary
- Using Azure Blob Storage

## Database Schema

The MySQL schema is in `server/database/schema.sql`. Key differences from PostgreSQL:
- Uses `VARCHAR(36)` for UUIDs (stored as strings)
- Uses `ENUM` for status/priority fields
- Uses `TIMESTAMP` with `ON UPDATE CURRENT_TIMESTAMP`
- Foreign keys use `ON DELETE CASCADE` or `ON DELETE SET NULL`

## Remaining Work

The following features still need to be implemented:
1. Comments API routes
2. Attachments API routes
3. Assignments API routes
4. SLA tracking API routes
5. Notifications API routes
6. Activity logs API routes
7. Reports API routes
8. Real-time notifications (WebSocket or polling)

## Demo Accounts

After setting up the database, you can create demo accounts using the script:

```bash
cd gr-management/server
node scripts/create-demo-accounts.js
```

Or manually create users in MySQL and assign roles.

