import mysql from 'mysql2/promise';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';

dotenv.config();

const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'grievance_management'
};

const departments = [
  {
    id: uuidv4(),
    name: 'Human Resources',
    description: 'Handles employee-related grievances, payroll, benefits, and workplace issues'
  },
  {
    id: uuidv4(),
    name: 'Information Technology',
    description: 'Manages IT-related issues, system access, hardware, and software problems'
  },
  {
    id: uuidv4(),
    name: 'Facilities Management',
    description: 'Deals with building maintenance, infrastructure, and facility-related concerns'
  },
  {
    id: uuidv4(),
    name: 'Finance',
    description: 'Handles financial matters, billing, reimbursement, and accounting issues'
  },
  {
    id: uuidv4(),
    name: 'Legal',
    description: 'Manages legal compliance, contracts, and regulatory matters'
  },
  {
    id: uuidv4(),
    name: 'Administration',
    description: 'General administrative issues and organizational matters'
  }
];

const categories = [
  // Human Resources Categories
  {
    id: uuidv4(),
    name: 'Payroll Issues',
    description: 'Problems related to salary, deductions, or payment processing',
    department_name: 'Human Resources'
  },
  {
    id: uuidv4(),
    name: 'Leave Management',
    description: 'Issues with leave requests, approvals, or leave balance',
    department_name: 'Human Resources'
  },
  {
    id: uuidv4(),
    name: 'Employee Relations',
    description: 'Workplace conflicts, harassment, or employee complaints',
    department_name: 'Human Resources'
  },
  {
    id: uuidv4(),
    name: 'Benefits & Insurance',
    description: 'Health insurance, retirement plans, and employee benefits',
    department_name: 'Human Resources'
  },
  
  // Information Technology Categories
  {
    id: uuidv4(),
    name: 'System Access',
    description: 'Login issues, password resets, or access permissions',
    department_name: 'Information Technology'
  },
  {
    id: uuidv4(),
    name: 'Hardware Issues',
    description: 'Computer, printer, or other hardware malfunctions',
    department_name: 'Information Technology'
  },
  {
    id: uuidv4(),
    name: 'Software Problems',
    description: 'Application errors, software installation, or compatibility issues',
    department_name: 'Information Technology'
  },
  {
    id: uuidv4(),
    name: 'Network & Connectivity',
    description: 'Internet, Wi-Fi, or network connectivity problems',
    department_name: 'Information Technology'
  },
  
  // Facilities Management Categories
  {
    id: uuidv4(),
    name: 'Building Maintenance',
    description: 'Repairs, cleaning, or general building upkeep',
    department_name: 'Facilities Management'
  },
  {
    id: uuidv4(),
    name: 'Utilities',
    description: 'Electricity, water, heating, or cooling issues',
    department_name: 'Facilities Management'
  },
  {
    id: uuidv4(),
    name: 'Security',
    description: 'Access cards, security systems, or safety concerns',
    department_name: 'Facilities Management'
  },
  {
    id: uuidv4(),
    name: 'Parking & Transportation',
    description: 'Parking space, vehicle issues, or transportation services',
    department_name: 'Facilities Management'
  },
  
  // Finance Categories
  {
    id: uuidv4(),
    name: 'Billing & Invoicing',
    description: 'Invoice processing, payment issues, or billing errors',
    department_name: 'Finance'
  },
  {
    id: uuidv4(),
    name: 'Reimbursement',
    description: 'Expense claims, travel reimbursement, or refund requests',
    department_name: 'Finance'
  },
  {
    id: uuidv4(),
    name: 'Budget & Planning',
    description: 'Budget allocation, financial planning, or cost concerns',
    department_name: 'Finance'
  },
  
  // Legal Categories
  {
    id: uuidv4(),
    name: 'Compliance',
    description: 'Regulatory compliance, policy adherence, or legal requirements',
    department_name: 'Legal'
  },
  {
    id: uuidv4(),
    name: 'Contracts',
    description: 'Contract review, negotiation, or contract-related issues',
    department_name: 'Legal'
  },
  {
    id: uuidv4(),
    name: 'Legal Disputes',
    description: 'Legal conflicts, disputes, or litigation matters',
    department_name: 'Legal'
  },
  
  // Administration Categories
  {
    id: uuidv4(),
    name: 'General Inquiry',
    description: 'General questions or administrative inquiries',
    department_name: 'Administration'
  },
  {
    id: uuidv4(),
    name: 'Documentation',
    description: 'Document requests, certificates, or official documentation',
    department_name: 'Administration'
  },
  {
    id: uuidv4(),
    name: 'Policy & Procedures',
    description: 'Questions about policies, procedures, or organizational rules',
    department_name: 'Administration'
  }
];

async function seedData() {
  let connection;
  
  try {
    console.log('🌱 Seeding departments and categories...\n');
    connection = await mysql.createConnection(DB_CONFIG);

    // First, insert departments
    console.log('📁 Inserting departments...');
    const departmentMap = new Map();
    
    for (const dept of departments) {
      // Check if department exists
      const [existing] = await connection.execute(
        'SELECT id FROM departments WHERE name = ?',
        [dept.name]
      );

      if (existing.length > 0) {
        console.log(`  ⚠️  Department "${dept.name}" already exists. Skipping...`);
        departmentMap.set(dept.name, existing[0].id);
      } else {
        await connection.execute(
          'INSERT INTO departments (id, name, description) VALUES (?, ?, ?)',
          [dept.id, dept.name, dept.description]
        );
        console.log(`  ✅ Created department: ${dept.name}`);
        departmentMap.set(dept.name, dept.id);
      }
    }

    console.log(`\n📂 Inserting categories...`);
    let createdCount = 0;
    let skippedCount = 0;

    for (const category of categories) {
      const departmentId = departmentMap.get(category.department_name);
      
      if (!departmentId) {
        console.log(`  ❌ Department "${category.department_name}" not found for category "${category.name}"`);
        continue;
      }

      // Check if category exists
      const [existing] = await connection.execute(
        'SELECT id FROM categories WHERE name = ? AND department_id = ?',
        [category.name, departmentId]
      );

      if (existing.length > 0) {
        console.log(`  ⚠️  Category "${category.name}" already exists in "${category.department_name}". Skipping...`);
        skippedCount++;
      } else {
        await connection.execute(
          'INSERT INTO categories (id, name, description, department_id) VALUES (?, ?, ?, ?)',
          [category.id, category.name, category.description, departmentId]
        );
        console.log(`  ✅ Created category: ${category.name} (${category.department_name})`);
        createdCount++;
      }
    }

    console.log('\n✨ Seeding complete!\n');
    console.log(`📊 Summary:`);
    console.log(`   - Departments: ${departments.length} total`);
    console.log(`   - Categories: ${createdCount} created, ${skippedCount} skipped`);
    
    // Show final counts
    const [deptCount] = await connection.execute('SELECT COUNT(*) as count FROM departments');
    const [catCount] = await connection.execute('SELECT COUNT(*) as count FROM categories');
    
    console.log(`\n📈 Database Status:`);
    console.log(`   - Total Departments: ${deptCount[0].count}`);
    console.log(`   - Total Categories: ${catCount[0].count}`);

  } catch (error) {
    console.error('\n❌ Error seeding data:');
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

// Run seeding
seedData();

