import { test, expect } from '@playwright/test';
import { DatabaseManager } from '../database/db';
import { DatabaseQueries } from '../database/queries';

test.describe('STEP 9: Comprehensive SELECT SQL Queries & Validation', () => {
  test.afterAll(async () => {
    await DatabaseManager.disconnect();
  });

  test('1. SELECT * : Retrieve all columns from Customers table', async () => {
    const sql = 'SELECT * FROM Customers';
    const records = await DatabaseQueries.executeQuery<any[]>(sql);

    console.log(`[SELECT *] Total rows returned: ${records.length}`);
    expect(records.length).toBeGreaterThanOrEqual(20);
    // Verify first row contains expected schema keys
    expect(records[0]).toHaveProperty('customer_id');
    expect(records[0]).toHaveProperty('first_name');
    expect(records[0]).toHaveProperty('email');
  });

  test('2. WHERE clause : Filter Employees by department_id = 1', async () => {
    const sql = 'SELECT employee_id, first_name, last_name, salary FROM Employees WHERE department_id = ?';
    const records = await DatabaseQueries.executeQuery<any[]>(sql, [1]);

    console.log(`[WHERE] Found ${records.length} employees in Department 1`);
    expect(records.length).toBeGreaterThan(0);
    records.forEach((emp) => {
      expect(emp.employee_id).toBeDefined();
    });
  });

  test('3. ORDER BY clause : Sort Products by price descending', async () => {
    const sql = 'SELECT product_name, price FROM Products ORDER BY price DESC';
    const records = await DatabaseQueries.executeQuery<any[]>(sql);

    expect(records.length).toBeGreaterThan(1);
    const highestPrice = Number(records[0].price);
    const secondHighestPrice = Number(records[1].price);
    console.log(`[ORDER BY] Highest: $${highestPrice}, Second: $${secondHighestPrice}`);
    expect(highestPrice).toBeGreaterThanOrEqual(secondHighestPrice);
  });

  test('4. LIMIT clause : Retrieve top 5 most expensive products', async () => {
    const sql = 'SELECT product_id, product_name, price FROM Products ORDER BY price DESC LIMIT 5';
    const records = await DatabaseQueries.executeQuery<any[]>(sql);

    console.log(`[LIMIT] Top 5 products count: ${records.length}`);
    expect(records.length).toBe(5);
  });

  test('5. LIKE operator : Find customers with email ending in @example.com', async () => {
    const sql = 'SELECT customer_id, email FROM Customers WHERE email LIKE ?';
    const records = await DatabaseQueries.executeQuery<any[]>(sql, ['%@example.com']);

    console.log(`[LIKE] Customers with @example.com emails: ${records.length}`);
    expect(records.length).toBeGreaterThanOrEqual(20);
    records.forEach((cust) => {
      expect(cust.email).toContain('@example.com');
    });
  });

  test('6. BETWEEN operator : Find employees with salary between $100,000 and $130,000', async () => {
    const sql = 'SELECT first_name, salary FROM Employees WHERE salary BETWEEN ? AND ?';
    const records = await DatabaseQueries.executeQuery<any[]>(sql, [100000, 130000]);

    console.log(`[BETWEEN] Employees in salary range: ${records.length}`);
    expect(records.length).toBeGreaterThan(0);
    records.forEach((emp) => {
      const sal = Number(emp.salary);
      expect(sal).toBeGreaterThanOrEqual(100000);
      expect(sal).toBeLessThanOrEqual(130000);
    });
  });

  test('7. IN operator : Find customers located in New York, London, or Chicago', async () => {
    const sql = 'SELECT customer_id, city FROM Customers WHERE city IN (?, ?, ?)';
    const records = await DatabaseQueries.executeQuery<any[]>(sql, ['New York', 'London', 'Chicago']);

    console.log(`[IN] Customers in target cities: ${records.length}`);
    expect(records.length).toBeGreaterThan(0);
    const allowedCities = ['New York', 'London', 'Chicago'];
    records.forEach((cust) => {
      expect(allowedCities).toContain(cust.city);
    });
  });

  test('8. GROUP BY clause : Count products grouped by category', async () => {
    const sql = 'SELECT category, COUNT(*) as product_count FROM Products GROUP BY category';
    const records = await DatabaseQueries.executeQuery<any[]>(sql);

    console.log(`[GROUP BY] Categories found: ${records.length}`);
    expect(records.length).toBeGreaterThan(0);
    records.forEach((row) => {
      expect(Number(row.product_count)).toBeGreaterThan(0);
    });
  });

  test('9. HAVING clause : Find departments having more than 3 employees', async () => {
    const sql = `
      SELECT department_id, COUNT(*) as employee_count
      FROM Employees
      GROUP BY department_id
      HAVING COUNT(*) > ?
    `;
    const records = await DatabaseQueries.executeQuery<any[]>(sql, [3]);

    console.log(`[HAVING] Departments with > 3 employees: ${records.length}`);
    records.forEach((dept) => {
      expect(Number(dept.employee_count)).toBeGreaterThan(3);
    });
  });

  test('10. COUNT function : Calculate total number of orders', async () => {
    const sql = 'SELECT COUNT(*) as total_orders FROM Orders';
    const record = await DatabaseQueries.getSingleRecord<any>(sql);

    expect(record).not.toBeNull();
    const total = Number(record.total_orders);
    console.log(`[COUNT] Total Orders: ${total}`);
    expect(total).toBeGreaterThanOrEqual(100);
  });

  test('11. SUM function : Calculate total revenue across all completed orders', async () => {
    const sql = "SELECT SUM(total_amount) as total_revenue FROM Orders WHERE status = 'COMPLETED'";
    const record = await DatabaseQueries.getSingleRecord<any>(sql);

    expect(record).not.toBeNull();
    const totalRevenue = Number(record.total_revenue);
    console.log(`[SUM] Total Revenue: $${totalRevenue}`);
    expect(totalRevenue).toBeGreaterThan(0);
  });

  test('12. AVG function : Calculate average employee salary', async () => {
    const sql = 'SELECT AVG(salary) as average_salary FROM Employees';
    const record = await DatabaseQueries.getSingleRecord<any>(sql);

    expect(record).not.toBeNull();
    const avgSalary = Number(record.average_salary);
    console.log(`[AVG] Average Salary: $${avgSalary.toFixed(2)}`);
    expect(avgSalary).toBeGreaterThan(50000);
  });

  test('13. MIN function : Find lowest product price', async () => {
    const sql = 'SELECT MIN(price) as min_price FROM Products';
    const record = await DatabaseQueries.getSingleRecord<any>(sql);

    expect(record).not.toBeNull();
    const minPrice = Number(record.min_price);
    console.log(`[MIN] Lowest Product Price: $${minPrice}`);
    expect(minPrice).toBeGreaterThan(0);
  });

  test('14. MAX function : Find highest employee salary', async () => {
    const sql = 'SELECT MAX(salary) as max_salary FROM Employees';
    const record = await DatabaseQueries.getSingleRecord<any>(sql);

    expect(record).not.toBeNull();
    const maxSalary = Number(record.max_salary);
    console.log(`[MAX] Highest Employee Salary: $${maxSalary}`);
    expect(maxSalary).toBeGreaterThanOrEqual(150000);
  });
});
