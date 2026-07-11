import { test, expect } from '@playwright/test';
import { DatabaseManager } from '../database/db';
import { DatabaseQueries } from '../database/queries';

test.describe('STEP 7: Database Connection Verification', () => {
  test.afterAll(async () => {
    // Gracefully close connection pool after tests
    await DatabaseManager.disconnect();
  });

  test('should successfully connect to local MySQL database and execute SELECT 1', async () => {
    // Execute our health check query: SELECT 1 AS status
    const result = await DatabaseQueries.executeQuery<Array<{ status: number }>>('SELECT 1 AS status');

    // Print raw output to console for inspection
    console.log('Database Connection Status Query Result:', result);

    // Verify array returned exactly one row
    expect(result.length).toBe(1);

    // Assert that status equals 1
    const row = result[0];
    expect(row.status).toBe(1);
    console.log('✔ Verified MySQL connection successfully returned status = 1');
  });

  test('should verify current active database name matches DB_NAME', async () => {
    const result = await DatabaseQueries.executeQuery<Array<{ dbName: string }>>('SELECT DATABASE() AS dbName');
    expect(result.length).toBe(1);
    expect(result[0].dbName).toBe(process.env.DB_NAME || 'playwright_demo');
  });
});
