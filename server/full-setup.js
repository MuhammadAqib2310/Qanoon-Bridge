const { Client } = require('pg');
const { exec } = require('child_process');
const util = require('util');
require('dotenv').config();

const execAsync = util.promisify(exec);

async function fullSetup() {
  console.log('🚀 Starting QanoonBridge Backend Setup...\n');

  // Step 1: Test PostgreSQL connection
  console.log('📋 Step 1: Testing PostgreSQL connection...');
  const client = new Client({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT, 10),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: 'postgres',
  });

  try {
    await client.connect();
    console.log('✅ PostgreSQL connection successful!');
    
    // Step 2: Create database if not exists
    console.log('\n📋 Step 2: Creating database...');
    const dbName = process.env.DB_NAME;
    const result = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [dbName]
    );

    if (result.rows.length === 0) {
      await client.query(`CREATE DATABASE "${dbName}"`);
      console.log(`✅ Database "${dbName}" created successfully!`);
    } else {
      console.log(`✅ Database "${dbName}" already exists!`);
    }

    await client.end();

    // Step 3: Run migrations
    console.log('\n📋 Step 3: Running database migrations...');
    try {
      const { stdout } = await execAsync('npm run migrate');
      console.log('✅ Migrations completed successfully!');
      console.log(stdout);
    } catch (error) {
      console.log('⚠️  Migration output:', error.stdout);
    }

    // Step 4: Run seeds
    console.log('\n📋 Step 4: Seeding database with initial data...');
    try {
      const { stdout } = await execAsync('npm run seed');
      console.log('✅ Database seeded successfully!');
      console.log(stdout);
    } catch (error) {
      console.log('⚠️  Seed output:', error.stdout);
    }

    console.log('\n🎉 Backend setup completed successfully!');
    console.log('\n📝 Next steps:');
    console.log('1. Run: npm run dev (to start the backend server)');
    console.log('2. Backend will be available at: http://localhost:5000');
    console.log('3. API endpoints will be at: http://localhost:5000/api/v1');
    console.log('4. Health check: http://localhost:5000/health');

  } catch (error) {
    console.error('\n❌ Setup failed:', error.message);
    console.log('\n🔧 Please check:');
    console.log('1. PostgreSQL is installed and running');
    console.log('2. Password in .env file is correct');
    console.log('3. PostgreSQL service is started');
    process.exit(1);
  }
}

fullSetup();