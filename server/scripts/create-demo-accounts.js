import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '..', '.env') });

const demoAccounts = [
  {
    email: 'admin@grievance.com',
    password: 'Admin123!',
    fullName: 'Admin User',
    role: 'admin'
  },
  {
    email: 'superadmin@grievance.com',
    password: 'SuperAdmin123!',
    fullName: 'Super Admin User',
    role: 'super_admin'
  },
  {
    email: 'handler@grievance.com',
    password: 'Handler123!',
    fullName: 'Handler User',
    role: 'handler'
  },
  {
    email: 'depthead@grievance.com',
    password: 'DeptHead123!',
    fullName: 'Department Head',
    role: 'department_head'
  },
  {
    email: 'complainant@grievance.com',
    password: 'Complainant123!',
    fullName: 'Complainant User',
    role: 'complainant'
  },
  {
    email: 'test@grievance.com',
    password: 'Test123!',
    fullName: 'Test User',
    role: 'complainant'
  }
];

async function createDemoAccounts() {
  let connection;

  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'grievance_management'
    });

    console.log('🚀 Creating demo accounts for Grievance Management System...\n');

    const createdUsers = [];
    const errors = [];

    for (const account of demoAccounts) {
      try {
        // Check if user exists
        const [existing] = await connection.execute(
          'SELECT id FROM users WHERE email = ?',
          [account.email]
        );

        let userId;

        if (existing.length > 0) {
          console.log(`⚠️  User ${account.email} already exists. Updating...`);
          userId = existing[0].id;

          // Update password
          const passwordHash = await bcrypt.hash(account.password, 10);
          await connection.execute(
            'UPDATE users SET password_hash = ? WHERE id = ?',
            [passwordHash, userId]
          );

          // Update profile
          await connection.execute(
            'UPDATE profiles SET full_name = ? WHERE id = ?',
            [account.fullName, userId]
          );

          // Update role
          await connection.execute(
            'UPDATE user_roles SET role = ? WHERE user_id = ?',
            [account.role, userId]
          );

          console.log(`✅ Updated ${account.email} with role ${account.role}`);
        } else {
          // Create new user
          userId = uuidv4();
          const passwordHash = await bcrypt.hash(account.password, 10);

          await connection.execute(
            'INSERT INTO users (id, email, password_hash, email_verified) VALUES (?, ?, ?, ?)',
            [userId, account.email, passwordHash, true]
          );

          await connection.execute(
            'INSERT INTO profiles (id, email, full_name) VALUES (?, ?, ?)',
            [userId, account.email, account.fullName]
          );

          await connection.execute(
            'INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, ?)',
            [uuidv4(), userId, account.role]
          );

          console.log(`✅ Created ${account.email} with role ${account.role}`);
        }

        createdUsers.push({ ...account, id: userId });
      } catch (error) {
        console.error(`❌ Error processing ${account.email}:`, error.message);
        errors.push({ email: account.email, error: error.message });
      }
    }

    console.log('\n✨ Demo accounts setup complete!\n');

    if (createdUsers.length > 0) {
      console.log('📋 Demo Account Credentials:');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      createdUsers.forEach(account => {
        console.log(`\n${account.role.toUpperCase().replace('_', ' ')}:`);
        console.log(`  Email: ${account.email}`);
        console.log(`  Password: ${account.password}`);
        console.log(`  Full Name: ${account.fullName}`);
      });
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    }

    if (errors.length > 0) {
      console.log('⚠️  Errors encountered:');
      errors.forEach(err => {
        console.log(`  - ${err.email}: ${err.error}`);
      });
      console.log('');
    }
  } catch (error) {
    console.error('❌ Database connection error:', error.message);
    console.log('\nPlease check your .env file configuration:');
    console.log('  DB_HOST=localhost');
    console.log('  DB_PORT=3306');
    console.log('  DB_USER=root');
    console.log('  DB_PASSWORD=your_password');
    console.log('  DB_NAME=grievance_management\n');
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

createDemoAccounts().catch(console.error);

