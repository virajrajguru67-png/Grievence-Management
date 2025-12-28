import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'grievance_management'
};

async function testSignIn() {
  let connection;
  
  try {
    console.log('Testing sign-in for complainant@grievance.com...\n');
    connection = await mysql.createConnection(DB_CONFIG);

    const email = 'complainant@grievance.com';
    const password = 'Complainant123!';

    // Get user
    const [users] = await connection.execute(
      'SELECT id, email, password_hash FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      console.log('❌ User not found!');
      return;
    }

    console.log('✓ User found');
    console.log(`  ID: ${users[0].id}`);
    console.log(`  Email: ${users[0].email}`);
    console.log(`  Password Hash: ${users[0].password_hash.substring(0, 20)}...`);

    // Test password verification
    console.log('\nTesting password verification...');
    const validPassword = await bcrypt.compare(password, users[0].password_hash);
    
    if (validPassword) {
      console.log('✓ Password is valid!');
    } else {
      console.log('❌ Password verification failed!');
      console.log('\nTrying to rehash the password...');
      
      // Rehash and update
      const newHash = await bcrypt.hash(password, 10);
      await connection.execute(
        'UPDATE users SET password_hash = ? WHERE id = ?',
        [newHash, users[0].id]
      );
      console.log('✓ Password hash updated');
      
      // Test again
      const [updatedUsers] = await connection.execute(
        'SELECT password_hash FROM users WHERE id = ?',
        [users[0].id]
      );
      const newValid = await bcrypt.compare(password, updatedUsers[0].password_hash);
      if (newValid) {
        console.log('✓ Password verification now works!');
      }
    }

    // Check profile
    const [profiles] = await connection.execute(
      'SELECT * FROM profiles WHERE id = ?',
      [users[0].id]
    );
    console.log(`\n✓ Profile exists: ${profiles.length > 0 ? 'Yes' : 'No'}`);

    // Check role
    const [roles] = await connection.execute(
      'SELECT role FROM user_roles WHERE user_id = ?',
      [users[0].id]
    );
    console.log(`✓ Role: ${roles[0]?.role || 'Not found'}`);

    console.log('\n✅ Sign-in test complete!');
    
  } catch (error) {
    console.error('\n❌ Error:');
    console.error(error.message);
    if (error.code) {
      console.error(`Error code: ${error.code}`);
    }
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

testSignIn();

