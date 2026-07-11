import { test, expect } from '@playwright/test';
import { DatabaseManager } from '../database/db';
import { DatabaseQueries } from '../database/queries';

test.describe('STEP 11: MySQL Transaction Control (COMMIT, ROLLBACK, SAVEPOINT)', () => {
  test.afterAll(async () => {
    await DatabaseManager.disconnect();
  });

  test('1. COMMIT : should persist inserted data after COMMIT', async () => {
    // Acquire a dedicated connection for the transaction lifecycle
    const connection = await DatabaseManager.getConnection();

    try {
      // 1. Start Transaction
      await connection.beginTransaction();
      console.log('✔ Started transaction for COMMIT test');

      const testEmail = `txn.commit.${Date.now()}@example.com`;

      // 2. Perform INSERT within transaction
      const [result]: any = await connection.execute(
        'INSERT INTO Customers (first_name, last_name, email, phone, city, country) VALUES (?, ?, ?, ?, ?, ?)',
        ['TxnCommit', 'User', testEmail, '555-0001', 'Denver', 'USA']
      );

      const insertedId = result.insertId;
      expect(insertedId).toBeGreaterThan(0);

      // 3. Commit Transaction
      await connection.commit();
      console.log(`✔ Committed transaction for Customer ID: ${insertedId}`);

      // 4. Verify record persists globally via standard query utility
      const savedRecord = await DatabaseQueries.getSingleRecord<any>(
        'SELECT * FROM Customers WHERE customer_id = ?',
        [insertedId]
      );

      expect(savedRecord).not.toBeNull();
      expect(savedRecord.email).toBe(testEmail);

      // Clean up test data
      await DatabaseQueries.delete('Customers', 'customer_id = ?', [insertedId]);
    } finally {
      connection.release();
    }
  });

  test('2. ROLLBACK : should discard changes when ROLLBACK is invoked', async () => {
    const connection = await DatabaseManager.getConnection();

    try {
      // 1. Start Transaction
      await connection.beginTransaction();
      console.log('✔ Started transaction for ROLLBACK test');

      const rollbackEmail = `txn.rollback.${Date.now()}@example.com`;

      // 2. Perform INSERT within transaction
      const [result]: any = await connection.execute(
        'INSERT INTO Customers (first_name, last_name, email, phone, city, country) VALUES (?, ?, ?, ?, ?, ?)',
        ['TxnRollback', 'User', rollbackEmail, '555-0002', 'Phoenix', 'USA']
      );

      const insertedId = result.insertId;
      expect(insertedId).toBeGreaterThan(0);

      // 3. Rollback Transaction
      await connection.rollback();
      console.log(`✔ Rolled back transaction for Customer ID: ${insertedId}`);

      // 4. Verify record was completely discarded
      const checkRecord = await DatabaseQueries.getSingleRecord(
        'SELECT * FROM Customers WHERE customer_id = ?',
        [insertedId]
      );

      expect(checkRecord).toBeNull();
      console.log('✔ Verified record does NOT exist in DB after ROLLBACK');
    } finally {
      connection.release();
    }
  });

  test('3. SAVEPOINT : should rollback to partial savepoint while keeping earlier statements', async () => {
    const connection = await DatabaseManager.getConnection();

    try {
      await connection.beginTransaction();
      console.log('✔ Started transaction for SAVEPOINT test');

      const emailA = `savepoint.a.${Date.now()}@example.com`;
      const emailB = `savepoint.b.${Date.now()}@example.com`;

      // Insert Customer A
      const [resA]: any = await connection.execute(
        'INSERT INTO Customers (first_name, last_name, email, phone, city, country) VALUES (?, ?, ?, ?, ?, ?)',
        ['SavepointA', 'User', emailA, '555-1111', 'Dallas', 'USA']
      );
      const idA = resA.insertId;

      // Create SAVEPOINT
      await connection.query('SAVEPOINT sp1');
      console.log('✔ Created SAVEPOINT sp1 after Customer A');

      // Insert Customer B after SAVEPOINT
      const [resB]: any = await connection.execute(
        'INSERT INTO Customers (first_name, last_name, email, phone, city, country) VALUES (?, ?, ?, ?, ?, ?)',
        ['SavepointB', 'User', emailB, '555-2222', 'Houston', 'USA']
      );
      const idB = resB.insertId;

      // Rollback specifically to SAVEPOINT sp1 (undoing Customer B only)
      await connection.query('ROLLBACK TO SAVEPOINT sp1');
      console.log('✔ Rolled back to SAVEPOINT sp1 (discarded Customer B)');

      // Commit transaction (persisting Customer A)
      await connection.commit();

      // Assert Customer A exists
      const recA = await DatabaseQueries.getSingleRecord('SELECT * FROM Customers WHERE customer_id = ?', [idA]);
      expect(recA).not.toBeNull();

      // Assert Customer B does NOT exist
      const recB = await DatabaseQueries.getSingleRecord('SELECT * FROM Customers WHERE customer_id = ?', [idB]);
      expect(recB).toBeNull();

      console.log('✔ SAVEPOINT validation successful: Customer A preserved, Customer B discarded');

      // Cleanup Customer A
      await DatabaseQueries.delete('Customers', 'customer_id = ?', [idA]);
    } finally {
      connection.release();
    }
  });
});
