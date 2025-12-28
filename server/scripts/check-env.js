import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __filename = fileURLToPath(
    import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '..', '.env') });

console.log('Checking environment variables...\n');

const required = {
    'DB_HOST': process.env.DB_HOST || 'localhost',
    'DB_PORT': process.env.DB_PORT || '3306',
    'DB_USER': process.env.DB_USER || 'root',
    'DB_PASSWORD': process.env.DB_PASSWORD || '(empty)',
    'DB_NAME': process.env.DB_NAME || 'grievance_management',
    'JWT_SECRET': process.env.JWT_SECRET || '(NOT SET - REQUIRED!)',
    'PORT': process.env.PORT || '3001',
    'CORS_ORIGIN': process.env.CORS_ORIGIN || 'http://localhost:8080'
};

console.log('Current Environment Variables:');
console.log('─'.repeat(60));
Object.entries(required).forEach(([key, value]) => {
    const status = (key === 'JWT_SECRET' && value === '(NOT SET - REQUIRED!)') ? '❌' : '✓';
    console.log(`${status} ${key.padEnd(15)} = ${value}`);
});
console.log('─'.repeat(60));

if (!process.env.JWT_SECRET) {
    console.log('\n⚠️  WARNING: JWT_SECRET is not set!');
    console.log('This will cause authentication to fail.\n');

    const envPath = path.join(__dirname, '..', '.env');
    const jwtSecret = crypto.randomBytes(32).toString('hex');

    console.log('Generating JWT_SECRET...');
    console.log(`Generated: ${jwtSecret}\n`);

    let envContent = '';
    if (fs.existsSync(envPath)) {
        envContent = fs.readFileSync(envPath, 'utf8');
    }

    if (!envContent.includes('JWT_SECRET')) {
        envContent += `\nJWT_SECRET=${jwtSecret}\n`;
        fs.writeFileSync(envPath, envContent);
        console.log('✓ JWT_SECRET added to .env file');
    } else {
        console.log('⚠️  JWT_SECRET already exists in .env (but not loaded)');
    }

    console.log('\nPlease restart your backend server for changes to take effect.');
}