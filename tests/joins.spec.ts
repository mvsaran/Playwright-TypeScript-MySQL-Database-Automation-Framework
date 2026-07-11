import { test, expect } from '@playwright/test';
import { DatabaseManager } from '../database/db';
import { DatabaseQueries } from '../database/queries';

test.describe('STEP 10: SQL JOIN Operations & Validation', () => {
  test.afterAll(async () => {
    await DatabaseManager.disconnect();
  });

  test('1. INNER JOIN : Join Employees with Departments to verify department names', async () => {
    const sql = `
      SELECT 
        e.employee_id,
        e.first_name,
        e.last_name,
        d.department_name,
        d.location
      FROM Employees e
      INNER JOIN Departments d ON e.department_id = d.department_id
      LIMIT 10
    `;

    const rows = await DatabaseQueries.executeQuery<any[]>(sql);
    console.log(`[INNER JOIN] Sample rows returned: ${rows.length}`);

    expect(rows.length).toBeGreaterThan(0);
    rows.forEach((row) => {
      expect(row.department_name).toBeDefined();
      expect(row.location).toBeDefined();
    });
  });

  test('2. LEFT JOIN : Join Customers with Orders to identify customers with or without orders', async () => {
    const sql = `
      SELECT 
        c.customer_id,
        c.first_name,
        c.last_name,
        o.order_id,
        o.total_amount
      FROM Customers c
      LEFT JOIN Orders o ON c.customer_id = o.customer_id
    `;

    const rows = await DatabaseQueries.executeQuery<any[]>(sql);
    console.log(`[LEFT JOIN] Total joined customer/order rows: ${rows.length}`);

    expect(rows.length).toBeGreaterThanOrEqual(20);
    // Left join ensures all customers are present even if order_id is null
    expect(rows[0]).toHaveProperty('customer_id');
    expect(rows[0]).toHaveProperty('order_id');
  });

  test('3. RIGHT JOIN : Join Orders with Products to ensure all products appear', async () => {
    const sql = `
      SELECT 
        o.order_id,
        o.quantity,
        p.product_id,
        p.product_name,
        p.price
      FROM Orders o
      RIGHT JOIN Products p ON o.product_id = p.product_id
    `;

    const rows = await DatabaseQueries.executeQuery<any[]>(sql);
    console.log(`[RIGHT JOIN] Total right-joined product/order rows: ${rows.length}`);

    expect(rows.length).toBeGreaterThanOrEqual(20);
    rows.forEach((row) => {
      expect(row.product_id).toBeDefined();
      expect(row.product_name).toBeDefined();
    });
  });

  test('4. FULL OUTER JOIN (via UNION) : Combine LEFT JOIN and RIGHT JOIN between Customers and Orders', async () => {
    // MySQL does not have native FULL OUTER JOIN keyword; we combine LEFT JOIN UNION RIGHT JOIN
    const sql = `
      SELECT c.customer_id, c.first_name, o.order_id, o.total_amount
      FROM Customers c
      LEFT JOIN Orders o ON c.customer_id = o.customer_id
      UNION
      SELECT c.customer_id, c.first_name, o.order_id, o.total_amount
      FROM Customers c
      RIGHT JOIN Orders o ON c.customer_id = o.customer_id
    `;

    const rows = await DatabaseQueries.executeQuery<any[]>(sql);
    console.log(`[FULL OUTER JOIN via UNION] Total union rows: ${rows.length}`);

    expect(rows.length).toBeGreaterThan(0);
    expect(rows[0]).toHaveProperty('customer_id');
    expect(rows[0]).toHaveProperty('order_id');
  });
});
