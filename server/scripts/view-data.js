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

async function viewData() {
  let connection;
  
  try {
    connection = await mysql.createConnection(DB_CONFIG);

    console.log('📊 Database Data Summary\n');
    console.log('═'.repeat(80));

    // Get departments
    const [departments] = await connection.execute(
      'SELECT id, name, description FROM departments ORDER BY name'
    );

    console.log(`\n📁 DEPARTMENTS (${departments.length} total):`);
    console.log('─'.repeat(80));
    departments.forEach((dept, index) => {
      console.log(`\n${index + 1}. ${dept.name}`);
      console.log(`   ID: ${dept.id}`);
      console.log(`   Description: ${dept.description || 'N/A'}`);
    });

    // Get categories grouped by department
    const [categories] = await connection.execute(
      `SELECT c.id, c.name, c.description, d.name as department_name
       FROM categories c
       LEFT JOIN departments d ON c.department_id = d.id
       ORDER BY d.name, c.name`
    );

    console.log(`\n\n📂 CATEGORIES (${categories.length} total):`);
    console.log('─'.repeat(80));
    
    let currentDept = '';
    categories.forEach((cat, index) => {
      if (cat.department_name !== currentDept) {
        currentDept = cat.department_name;
        console.log(`\n📁 ${currentDept}:`);
      }
      console.log(`   • ${cat.name}`);
      if (cat.description) {
        console.log(`     ${cat.description}`);
      }
    });

    console.log('\n' + '═'.repeat(80));
    console.log('✅ Data verification complete!\n');

  } catch (error) {
    console.error('\n❌ Error:');
    console.error(error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

viewData();

