import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';
import * as dotenv from 'dotenv';

dotenv.config();

async function setupDatabase() {
  console.log('[Database Setup] Connecting to MySQL Server...');
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
  });

  try {
    console.log('[Database Setup] Connected successfully to MySQL Server.');

    // 1. Execute schema.sql
    const schemaPath = path.join(__dirname, '../sql/schema.sql');
    console.log(`[Database Setup] Executing schema file: ${schemaPath}`);
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await connection.query(schemaSql);
    console.log('✔ Successfully executed schema.sql (Created database playwright_demo & tables)');

    // 2. Execute sampleData.sql
    const sampleDataPath = path.join(__dirname, '../sql/sampleData.sql');
    console.log(`[Database Setup] Executing sample data file: ${sampleDataPath}`);
    const sampleDataSql = fs.readFileSync(sampleDataPath, 'utf8');
    await connection.query(sampleDataSql);
    console.log('✔ Successfully executed sampleData.sql (Inserted realistic sample records)');

    console.log('[Database Setup] Database initialization completed successfully!');
  } catch (error: any) {
    console.error('[Database Setup ERROR]', error.message);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

setupDatabase();
