# API Routes Documentation

Complete list of all API endpoints for the Grievance Management System.

## Base URL
`http://localhost:3001/api`

## Authentication
All routes (except `/auth/signup` and `/auth/signin`) require authentication via JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Authentication Routes

### POST `/auth/signup`
Create a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe"
}
```

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "John Doe",
    "role": "complainant"
  },
  "token": "jwt_token"
}
```

### POST `/auth/signin`
Sign in with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "John Doe",
    "role": "complainant"
  },
  "token": "jwt_token"
}
```

### GET `/auth/me`
Get current user information.

**Response:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "full_name": "John Doe",
  "role": "complainant"
}
```

---

## Grievance Routes

### GET `/grievances`
Get all grievances with optional filters.

**Query Parameters:**
- `status` - Filter by status
- `priority` - Filter by priority
- `category_id` - Filter by category
- `department_id` - Filter by department
- `assigned_to` - Filter by assigned user
- `complainant_id` - Filter by complainant
- `search` - Search in subject, description, ticket_number

**Response:**
```json
[
  {
    "id": "uuid",
    "ticket_number": "GRV-20240101-0001",
    "subject": "Issue subject",
    "description": "Issue description",
    "status": "submitted",
    "priority": "medium",
    ...
  }
]
```

### GET `/grievances/:id`
Get a specific grievance by ID.

### POST `/grievances`
Create a new grievance.

**Request Body:**
```json
{
  "subject": "Issue subject",
  "description": "Issue description",
  "category_id": "uuid",
  "department_id": "uuid",
  "priority": "medium",
  "is_anonymous": false
}
```

### PATCH `/grievances/:id`
Update a grievance (handler/admin only).

**Request Body:**
```json
{
  "status": "in_progress",
  "assigned_to": "uuid"
}
```

---

## Department Routes

### GET `/departments`
Get all departments.

### GET `/departments/:id`
Get a specific department.

### POST `/departments`
Create a department (admin only).

### PATCH `/departments/:id`
Update a department (admin only).

### DELETE `/departments/:id`
Delete a department (admin only).

---

## Category Routes

### GET `/categories`
Get all categories.

**Query Parameters:**
- `department_id` - Filter by department

### GET `/categories/:id`
Get a specific category.

### POST `/categories`
Create a category (admin only).

### PATCH `/categories/:id`
Update a category (admin only).

### DELETE `/categories/:id`
Delete a category (admin only).

---

## Comment Routes

### GET `/comments/grievance/:grievanceId`
Get all comments for a grievance.

**Response:**
```json
[
  {
    "id": "uuid",
    "grievance_id": "uuid",
    "comment": "Comment text",
    "is_internal": false,
    "created_by": "uuid",
    "created_at": "2024-01-01T00:00:00Z",
    "created_by_user": {
      "id": "uuid",
      "full_name": "John Doe",
      "email": "user@example.com"
    }
  }
]
```

### POST `/comments`
Create a comment.

**Request Body:**
```json
{
  "grievance_id": "uuid",
  "comment": "Comment text",
  "is_internal": false
}
```

### PATCH `/comments/:id`
Update a comment (only by creator).

### DELETE `/comments/:id`
Delete a comment (only by creator).

---

## Attachment Routes

### GET `/attachments/grievance/:grievanceId`
Get all attachments for a grievance.

### POST `/attachments`
Upload an attachment.

**Request:** Multipart form data
- `file` - The file to upload
- `grievance_id` - The grievance ID

**Response:**
```json
{
  "id": "uuid",
  "file_name": "document.pdf",
  "file_path": "filename.pdf",
  "file_size": 1024,
  "mime_type": "application/pdf",
  "public_url": "/uploads/filename.pdf"
}
```

### DELETE `/attachments/:id`
Delete an attachment (only by uploader).

---

## Assignment Routes

### POST `/assignments`
Assign a grievance to a handler (handler/admin only).

**Request Body:**
```json
{
  "grievance_id": "uuid",
  "assigned_to": "uuid",
  "notes": "Optional notes"
}
```

### PATCH `/assignments/:grievanceId/unassign`
Unassign a grievance (handler/admin only).

### GET `/assignments/grievance/:grievanceId`
Get assignment history for a grievance.

### GET `/assignments/handlers/department/:departmentId`
Get all handlers in a department.

---

## SLA Routes

### GET `/sla/configs`
Get all SLA configurations (admin only).

### POST `/sla/configs`
Create an SLA configuration (admin only).

**Request Body:**
```json
{
  "category_id": "uuid",
  "department_id": "uuid",
  "priority": "medium",
  "response_time_hours": 24,
  "resolution_time_hours": 72
}
```

### PATCH `/sla/configs/:id`
Update an SLA configuration (admin only).

### GET `/sla/tracking/:grievanceId`
Get SLA tracking for a grievance.

### GET `/sla/violations`
Get all SLA violations (admin only).

### PATCH `/sla/tracking/:grievanceId/response`
Mark response deadline as met (handler/admin only).

### PATCH `/sla/tracking/:grievanceId/resolution`
Mark resolution deadline as met (handler/admin only).

---

## Notification Routes

### GET `/notifications`
Get notifications for current user.

**Query Parameters:**
- `unread_only` - Only return unread notifications

### GET `/notifications/unread-count`
Get count of unread notifications.

### PATCH `/notifications/:id/read`
Mark a notification as read.

### PATCH `/notifications/read-all`
Mark all notifications as read.

### DELETE `/notifications/:id`
Delete a notification.

---

## Activity Log Routes

### GET `/activity/grievance/:grievanceId`
Get activity logs for a grievance.

### GET `/activity/user`
Get activity logs for current user.

**Query Parameters:**
- `limit` - Maximum number of logs (default: 50)

### GET `/activity`
Get all activity logs (admin only).

**Query Parameters:**
- `user_id` - Filter by user
- `grievance_id` - Filter by grievance
- `action` - Filter by action
- `start_date` - Filter by start date
- `end_date` - Filter by end date
- `limit` - Maximum number of logs (default: 100)

---

## Error Responses

All routes return errors in the following format:

```json
{
  "error": "Error message"
}
```

**Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

