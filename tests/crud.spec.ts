import { test, expect } from '@playwright/test';
import { DatabaseManager } from '../database/db';
import { DatabaseQueries } from '../database/queries';

test.describe('STEP 8: CRUD Operations on Customers Table', () => {
  let createdCustomerId: number;

  test.afterAll(async () => {
    // Cleanup any residual test data and disconnect pool
    if (createdCustomerId) {
      await DatabaseQueries.delete('Customers', 'customer_id = ?', [createdCustomerId]);
    }
    await DatabaseManager.disconnect();
  });

  test('CREATE (INSERT): should insert a new customer and verify record', async () => {
    const newCustomer = {
      first_name: 'TestAutomation',
      last_name: 'SDET',
      email: `sdet.auto.${Date.now()}@example.com`,
      phone: '555-9999',
      city: 'San Jose',
      country: 'USA'
    };

    // 1. Perform INSERT operation
    const insertResult = await DatabaseQueries.insert('Customers', newCustomer);

    // Assert insert succeeded and generated an ID
    expect(insertResult.affectedRows).toBe(1);
    expect(insertResult.insertId).toBeGreaterThan(0);

    createdCustomerId = insertResult.insertId;
    console.log(`✔ Inserted new customer with ID: ${createdCustomerId}`);

    // 2. Perform SELECT to verify inserted data matches exactly
    const insertedRecord = await DatabaseQueries.getSingleRecord<any>(
      'SELECT * FROM Customers WHERE customer_id = ?',
      [createdCustomerId]
    );

    expect(insertedRecord).not.toBeNull();
    expect(insertedRecord.first_name).toBe(newCustomer.first_name);
    expect(insertedRecord.last_name).toBe(newCustomer.last_name);
    expect(insertedRecord.email).toBe(newCustomer.email);
    expect(insertedRecord.city).toBe(newCustomer.city);
    expect(insertedRecord.country).toBe(newCustomer.country);
  });

  test('READ (SELECT): should fetch customer details and assert properties', async () => {
    expect(createdCustomerId).toBeDefined();

    const customer = await DatabaseQueries.getSingleRecord<any>(
      'SELECT customer_id, first_name, last_name, email, city FROM Customers WHERE customer_id = ?',
      [createdCustomerId]
    );

    expect(customer).toBeDefined();
    expect(customer.customer_id).toBe(createdCustomerId);
    expect(customer.first_name).toBe('TestAutomation');
    expect(customer.city).toBe('San Jose');
  });

  test('UPDATE: should update customer city and phone, then verify updated record', async () => {
    expect(createdCustomerId).toBeDefined();

    const updatePayload = {
      city: 'Seattle',
      phone: '555-8888'
    };

    // 1. Perform UPDATE operation
    const updateResult = await DatabaseQueries.update(
      'Customers',
      updatePayload,
      'customer_id = ?',
      [createdCustomerId]
    );

    expect(updateResult.affectedRows).toBe(1);

    // 2. Perform SELECT to verify updated fields
    const updatedRecord = await DatabaseQueries.getSingleRecord<any>(
      'SELECT * FROM Customers WHERE customer_id = ?',
      [createdCustomerId]
    );

    expect(updatedRecord).not.toBeNull();
    expect(updatedRecord.city).toBe('Seattle');
    expect(updatedRecord.phone).toBe('555-8888');
    // Verify untouched fields remain identical
    expect(updatedRecord.first_name).toBe('TestAutomation');
  });

  test('DELETE: should delete customer record and verify it no longer exists', async () => {
    expect(createdCustomerId).toBeDefined();

    // 1. Perform DELETE operation
    const deleteResult = await DatabaseQueries.delete(
      'Customers',
      'customer_id = ?',
      [createdCustomerId]
    );

    expect(deleteResult.affectedRows).toBe(1);

    // 2. Perform SELECT to assert record is completely removed (null)
    const deletedRecord = await DatabaseQueries.getSingleRecord(
      'SELECT * FROM Customers WHERE customer_id = ?',
      [createdCustomerId]
    );

    expect(deletedRecord).toBeNull();
    console.log(`✔ Customer ID ${createdCustomerId} verified deleted from database`);
  });
});
