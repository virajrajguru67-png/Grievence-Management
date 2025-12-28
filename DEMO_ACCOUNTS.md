# Demo Accounts for Grievance Management System

## 📋 Demo Account Credentials

After running the creation script, use these credentials to login:

### Super Admin Account
- **Email**: `superadmin@grievance.com`
- **Password**: `SuperAdmin123!`
- **Role**: Super Admin (full system access)

### Admin Account
- **Email**: `admin@grievance.com`
- **Password**: `Admin123!`
- **Role**: Admin (full access, system configuration)

### Department Head Account
- **Email**: `depthead@grievance.com`
- **Password**: `DeptHead123!`
- **Role**: Department Head (view department grievances, assign handlers, escalate)

### Handler Account
- **Email**: `handler@grievance.com`
- **Password**: `Handler123!`
- **Role**: Handler (view assigned grievances, update status, add responses)

### Complainant Account
- **Email**: `complainant@grievance.com`
- **Password**: `Complainant123!`
- **Role**: Complainant (submit grievances, view own grievances, add comments)

### Test Account
- **Email**: `test@grievance.com`
- **Password**: `Test123!`
- **Role**: Complainant (read-only access for testing)

---

## 🚀 How to Create Demo Accounts

### Method 1: Using Node.js Script (Recommended)

1. **Get your Supabase Service Role Key:**
   - Go to **Supabase Dashboard** → **Project Settings** → **API**
   - Copy the **service_role** key (⚠️ Keep this secret!)

2. **Add to .env file:**
   ```env
   SUPABASE_URL=your_supabase_url
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```

3. **Install dotenv if needed:**
   ```bash
   npm install dotenv
   ```

4. **Run the script:**
   ```bash
   cd gr-management
   node scripts/create-demo-accounts.js
   ```

5. **You should see:**
   ```
   ✅ Created user: admin@grievance.com
   ✅ Set role 'admin' for admin@grievance.com
   ...
   ```

### Method 2: Manual Creation via Supabase Dashboard

1. Go to **Supabase Dashboard** → **Authentication** → **Users**
2. Click **"Add user"** → **"Create new user"**
3. For each account:
   - Enter email (e.g., `admin@grievance.com`)
   - Enter password (e.g., `Admin123!`)
   - Check **"Auto Confirm User"** (important!)
   - Click **"Create user"**

4. **Assign roles** (run in SQL Editor):
   ```sql
   -- Replace USER_ID with the actual user ID from auth.users
   INSERT INTO public.user_roles (user_id, role)
   VALUES ('USER_ID', 'admin')
   ON CONFLICT (user_id) DO UPDATE SET role = 'admin';
   ```

### Method 3: Quick SQL Creation (Advanced)

Run this in Supabase SQL Editor after creating users manually:

```sql
-- First, get user IDs
SELECT id, email FROM auth.users WHERE email IN (
  'superadmin@grievance.com',
  'admin@grievance.com',
  'depthead@grievance.com',
  'handler@grievance.com',
  'complainant@grievance.com',
  'test@grievance.com'
);

-- Then create/update profiles and roles
INSERT INTO public.profiles (id, email, full_name, created_at, updated_at)
SELECT 
  u.id,
  u.email,
  CASE u.email
    WHEN 'superadmin@grievance.com' THEN 'Super Admin User'
    WHEN 'admin@grievance.com' THEN 'Admin User'
    WHEN 'depthead@grievance.com' THEN 'Department Head'
    WHEN 'handler@grievance.com' THEN 'Handler User'
    WHEN 'complainant@grievance.com' THEN 'Complainant User'
    WHEN 'test@grievance.com' THEN 'Test User'
    ELSE split_part(u.email, '@', 1)
  END as full_name,
  u.created_at,
  now()
FROM auth.users u
WHERE u.email IN (
  'superadmin@grievance.com',
  'admin@grievance.com',
  'depthead@grievance.com',
  'handler@grievance.com',
  'complainant@grievance.com',
  'test@grievance.com'
)
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  full_name = EXCLUDED.full_name,
  updated_at = now();

-- Set roles
INSERT INTO public.user_roles (user_id, role)
SELECT 
  u.id,
  CASE u.email
    WHEN 'superadmin@grievance.com' THEN 'super_admin'
    WHEN 'admin@grievance.com' THEN 'admin'
    WHEN 'depthead@grievance.com' THEN 'department_head'
    WHEN 'handler@grievance.com' THEN 'handler'
    WHEN 'complainant@grievance.com' THEN 'complainant'
    WHEN 'test@grievance.com' THEN 'complainant'
  END as role
FROM auth.users u
WHERE u.email IN (
  'superadmin@grievance.com',
  'admin@grievance.com',
  'depthead@grievance.com',
  'handler@grievance.com',
  'complainant@grievance.com',
  'test@grievance.com'
)
ON CONFLICT (user_id) DO UPDATE SET role = EXCLUDED.role;
```

---

## ✅ After Creating Accounts

1. **Disable email verification** (if not already done):
   - Supabase Dashboard → Authentication → Settings
   - Uncheck "Enable email confirmations"

2. **Test login:**
   - Go to `http://localhost:8080/auth`
   - Try logging in with any of the demo accounts
   - You should be able to access the dashboard

3. **Verify roles:**
   - Login as superadmin → Should see all admin pages
   - Login as admin → Should see admin pages
   - Login as handler → Should see "Assigned to Me" page
   - Login as complainant → Should only see own grievances

---

## 🔒 Security Note

⚠️ **These are demo accounts with simple passwords!**
- Only use for development/testing
- Change passwords before deploying to production
- Consider deleting these accounts in production

---

## 🐛 Troubleshooting

### "User already exists" error
- The script will update existing users
- Or delete the user from Supabase Dashboard and run script again

### "Email not confirmed" error
- Make sure "Auto Confirm User" is checked when creating users
- Or disable email confirmations in Supabase settings

### Role not working
- Check that user_roles table has the correct entry
- Verify the role enum values match: 'complainant', 'handler', 'department_head', 'admin', 'super_admin'

