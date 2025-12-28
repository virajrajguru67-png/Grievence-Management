import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'grievance_management'
};

async function viewUsers() {
  let connection;
  
  try {
    console.log('Connecting to MySQL server...');
    connection = await mysql.createConnection(DB_CONFIG);
    console.log('✓ Connected to database: grievance_management\n');

    // Check if users table exists
    const [tables] = await connection.query("SHOW TABLES LIKE 'users'");
    
    if (tables.length === 0) {
      console.log('❌ users table not found!');
      return;
    }

    console.log('✓ users table exists\n');

    // Get table structure
    console.log('Table Structure:');
    console.log('─'.repeat(80));
    const [columns] = await connection.query('DESCRIBE users');
    columns.forEach(col => {
      const nullInfo = col.Null === 'YES' ? 'NULL' : 'NOT NULL';
      const defaultInfo = col.Default !== null ? `DEFAULT ${col.Default}` : '';
      console.log(`  ${col.Field.padEnd(20)} ${col.Type.padEnd(30)} ${nullInfo} ${defaultInfo}`);
    });
    console.log('─'.repeat(80));
    console.log();

    // Get row count
    const [countResult] = await connection.query('SELECT COUNT(*) as count FROM users');
    const rowCount = countResult[0].count;
    console.log(`Total rows: ${rowCount}\n`);

    if (rowCount > 0) {
      // Get all users (limit to 20 for display)
      const [users] = await connection.query('SELECT id, email, email_verified, created_at FROM users LIMIT 20');
      
      console.log('Users Data:');
      console.log('─'.repeat(80));
      console.log(`${'ID'.padEnd(38)} ${'Email'.padEnd(30)} ${'Verified'.padEnd(10)} Created At`);
      console.log('─'.repeat(80));
      
      users.forEach(user => {
        const id = user.id.substring(0, 36);
        const email = user.email.substring(0, 28);
        const verified = user.email_verified ? 'Yes' : 'No';
        const createdAt = new Date(user.created_at).toLocaleString();
        console.log(`${id} ${email.padEnd(30)} ${verified.padEnd(10)} ${createdAt}`);
      });
      
      if (rowCount > 20) {
        console.log(`\n... and ${rowCount - 20} more rows`);
      }
      console.log('─'.repeat(80));
    } else {
      console.log('⚠ No users found in the table.');
      console.log('You can create demo accounts by running: npm run create-demo-accounts');
    }

    console.log('\n✅ Query completed successfully!');
    
  } catch (error) {
    console.error('\n❌ Error:');
    console.error(error.message);
    if (error.code) {
      console.error(`Error code: ${error.code}`);
    }
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run
viewUsers();

