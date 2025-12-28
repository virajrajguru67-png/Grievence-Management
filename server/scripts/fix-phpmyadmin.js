import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  multipleStatements: true
};

async function fixPhpMyAdmin() {
  let connection;
  
  try {
    console.log('Connecting to MySQL server...');
    connection = await mysql.createConnection(DB_CONFIG);
    console.log('✓ Connected to MySQL server');

    console.log('\nFixing phpMyAdmin permissions...');
    
    // Check if pma user exists
    const [users] = await connection.query(
      "SELECT User, Host FROM mysql.user WHERE User = 'pma' AND Host = 'localhost'"
    );

    if (users.length === 0) {
      console.log('Creating pma user...');
      await connection.query("CREATE USER 'pma'@'localhost' IDENTIFIED BY ''");
      console.log('✓ pma user created');
    } else {
      console.log('✓ pma user already exists');
    }

    // Grant permissions
    console.log('Granting permissions to pma user...');
    await connection.query("GRANT USAGE ON *.* TO 'pma'@'localhost'");
    await connection.query("GRANT SELECT, INSERT, UPDATE, DELETE ON `phpmyadmin`.* TO 'pma'@'localhost'");
    await connection.query("FLUSH PRIVILEGES");
    console.log('✓ Permissions granted');

    // Verify the users table exists in grievance_management
    console.log('\nVerifying users table in grievance_management...');
    await connection.query('USE grievance_management');
    const [tables] = await connection.query("SHOW TABLES LIKE 'users'");
    
    if (tables.length > 0) {
      console.log('✓ users table exists');
      
      // Count rows
      const [rows] = await connection.query('SELECT COUNT(*) as count FROM users');
      console.log(`✓ users table has ${rows[0].count} rows`);
      
      // Show table structure
      const [columns] = await connection.query('DESCRIBE users');
      console.log('\nTable structure:');
      columns.forEach(col => {
        console.log(`  - ${col.Field} (${col.Type})`);
      });
    } else {
      console.log('⚠ users table not found');
    }

    console.log('\n✅ phpMyAdmin permissions fixed!');
    console.log('\nYou can now refresh phpMyAdmin and view the users table.');
    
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
      console.log('\nConnection closed');
    }
  }
}

// Run fix
fixPhpMyAdmin();

