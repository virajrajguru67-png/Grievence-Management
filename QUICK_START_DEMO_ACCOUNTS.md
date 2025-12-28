# 🚀 Quick Start: Create Demo Accounts

## Method 1: Using Node.js Script (Easiest - Recommended)

### Step 1: Get Service Role Key

1. Go to **Supabase Dashboard** → **Project Settings** → **API**
2. Find **service_role** key (⚠️ Keep this secret - it has admin access!)
3. Copy it

### Step 2: Add to .env File

Create or edit `.env` file in `gr-management` directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

### Step 3: Run the Script

```bash
cd gr-management
npm run create-demo-accounts
```

Or directly:
```bash
node scripts/create-demo-accounts.js
```

### Step 4: Done! ✅

The script will create 6 demo accounts. Use these to login:

---

## 📋 Demo Account Credentials

| Role | Email | Password |
|------|-------|----------|
| **Super Admin** | `superadmin@grievance.com` | `SuperAdmin123!` |
| **Admin** | `admin@grievance.com` | `Admin123!` |
| **Department Head** | `depthead@grievance.com` | `DeptHead123!` |
| **Handler** | `handler@grievance.com` | `Handler123!` |
| **Complainant** | `complainant@grievance.com` | `Complainant123!` |
| **Test** | `test@grievance.com` | `Test123!` |

---

## Method 2: Manual Creation (If Script Doesn't Work)

### Step 1: Create Users in Supabase Dashboard

1. Go to **Supabase Dashboard** → **Authentication** → **Users**
2. Click **"Add user"** → **"Create new user"**
3. For each account:
   - **Email**: `admin@grievance.com`
   - **Password**: `Admin123!`
   - ✅ Check **"Auto Confirm User"** (IMPORTANT!)
   - Click **"Create user"**
4. Repeat for all 6 accounts

### Step 2: Run SQL to Set Roles

1. Go to **Supabase Dashboard** → **SQL Editor**
2. Open `gr-management/supabase/CREATE_DEMO_ACCOUNTS.sql`
3. Run **STEP 2** section (creates profiles and roles)
4. Run **STEP 3** section (verifies setup)

---

## ✅ Verify Accounts

After creating accounts, verify they work:

1. Go to `http://localhost:8080/auth`
2. Try logging in with `admin@grievance.com` / `Admin123!`
3. You should be logged in and see the dashboard

---

## 🔑 Quick Login Reference

**Super Admin:**
- Email: `superadmin@grievance.com`
- Password: `SuperAdmin123!`

**Admin:**
- Email: `admin@grievance.com`
- Password: `Admin123!`

**Department Head:**
- Email: `depthead@grievance.com`
- Password: `DeptHead123!`

**Handler:**
- Email: `handler@grievance.com`
- Password: `Handler123!`

**Complainant:**
- Email: `complainant@grievance.com`
- Password: `Complainant123!`

**Test User:**
- Email: `test@grievance.com`
- Password: `Test123!`

