# 50 Executable SQL Interview Questions & Solutions for SDETs

This guide contains **50 real-world SQL interview questions** and their **executable SQL solutions** using the `playwright_demo` database (`Departments`, `Employees`, `Customers`, `Products`, `Orders`).

All queries can be executed directly inside **MySQL Workbench** against the `playwright_demo` database.

---

## Basic & Intermediate SELECT Queries (Q1 – Q10)

### 1. Retrieve all active employees along with their salary and hire date.
```sql
SELECT employee_id, first_name, last_name, salary, hire_date 
FROM Employees 
ORDER BY hire_date DESC;
```

### 2. Find all customers located in either 'New York', 'Los Angeles', or 'Chicago'.
```sql
SELECT customer_id, first_name, last_name, email, city 
FROM Customers 
WHERE city IN ('New York', 'Los Angeles', 'Chicago');
```

### 3. Retrieve products where the price is between $100.00 and $500.00.
```sql
SELECT product_id, sku, product_name, category, price 
FROM Products 
WHERE price BETWEEN 100.00 AND 500.00 
ORDER BY price ASC;
```

### 4. Find all customers whose email address ends with '@example.com'.
```sql
SELECT customer_id, first_name, last_name, email 
FROM Customers 
WHERE email LIKE '%@example.com';
```

### 5. Find the top 3 most expensive products in the inventory.
```sql
SELECT product_id, product_name, price 
FROM Products 
ORDER BY price DESC 
LIMIT 3;
```

### 6. Count the total number of products available in each category.
```sql
SELECT category, COUNT(*) AS total_products 
FROM Products 
GROUP BY category 
ORDER BY total_products DESC;
```

### 7. Find departments that have more than 4 employees.
```sql
SELECT department_id, COUNT(*) AS employee_count 
FROM Employees 
GROUP BY department_id 
HAVING COUNT(*) > 4;
```

### 8. Calculate total stock quantity and average price per product category.
```sql
SELECT 
    category, 
    SUM(stock_quantity) AS total_stock, 
    ROUND(AVG(price), 2) AS average_price 
FROM Products 
GROUP BY category;
```

### 9. Find all employees hired in the year 2022.
```sql
SELECT employee_id, first_name, last_name, hire_date 
FROM Employees 
WHERE YEAR(hire_date) = 2022;
```

### 10. Display unique cities where customers are registered.
```sql
SELECT DISTINCT city, country 
FROM Customers 
ORDER BY city ASC;
```

---

## JOINS & Relationships (Q11 – Q20)

### 11. Retrieve each employee's full name along with their department name and location.
```sql
SELECT 
    CONCAT(e.first_name, ' ', e.last_name) AS employee_name, 
    d.department_name, 
    d.location 
FROM Employees e 
INNER JOIN Departments d ON e.department_id = d.department_id;
```

### 12. Find all customers and their orders (including customers who have placed zero orders).
```sql
SELECT 
    c.customer_id, 
    CONCAT(c.first_name, ' ', c.last_name) AS customer_name, 
    o.order_id, 
    o.total_amount, 
    o.status 
FROM Customers c 
LEFT JOIN Orders o ON c.customer_id = o.customer_id;
```

### 13. List all products that have never been ordered.
```sql
SELECT p.product_id, p.sku, p.product_name 
FROM Products p 
LEFT JOIN Orders o ON p.product_id = o.product_id 
WHERE o.order_id IS NULL;
```

### 14. Retrieve order details including customer email and product name.
```sql
SELECT 
    o.order_id, 
    o.order_date, 
    c.email AS customer_email, 
    p.product_name, 
    o.quantity, 
    o.total_amount 
FROM Orders o 
INNER JOIN Customers c ON o.customer_id = c.customer_id 
INNER JOIN Products p ON o.product_id = p.product_id;
```

### 15. Find the total spend per customer across all orders.
```sql
SELECT 
    c.customer_id, 
    CONCAT(c.first_name, ' ', c.last_name) AS customer_name, 
    COALESCE(SUM(o.total_amount), 0) AS total_spent 
FROM Customers c 
LEFT JOIN Orders o ON c.customer_id = o.customer_id 
GROUP BY c.customer_id, customer_name 
ORDER BY total_spent DESC;
```

### 16. Find customers who have placed more than 3 orders.
```sql
SELECT 
    c.customer_id, 
    c.email, 
    COUNT(o.order_id) AS order_count 
FROM Customers c 
INNER JOIN Orders o ON c.customer_id = o.customer_id 
GROUP BY c.customer_id, c.email 
HAVING COUNT(o.order_id) > 3;
```

### 17. Find the most popular product category based on total quantity sold.
```sql
SELECT 
    p.category, 
    SUM(o.quantity) AS total_units_sold 
FROM Orders o 
INNER JOIN Products p ON o.product_id = p.product_id 
GROUP BY p.category 
ORDER BY total_units_sold DESC 
LIMIT 1;
```

### 18. Simulate a FULL OUTER JOIN between Customers and Orders using UNION.
```sql
SELECT c.customer_id, c.first_name, o.order_id, o.total_amount 
FROM Customers c 
LEFT JOIN Orders o ON c.customer_id = o.customer_id 
UNION 
SELECT c.customer_id, c.first_name, o.order_id, o.total_amount 
FROM Customers c 
RIGHT JOIN Orders o ON c.customer_id = o.customer_id;
```

### 19. Retrieve each department along with the average salary paid in that department.
```sql
SELECT 
    d.department_name, 
    COUNT(e.employee_id) AS total_employees, 
    ROUND(AVG(e.salary), 2) AS avg_salary 
FROM Departments d 
LEFT JOIN Employees e ON d.department_id = e.department_id 
GROUP BY d.department_id, d.department_name;
```

### 20. Find pairs of employees working in the same department (Self-Join pattern).
```sql
SELECT 
    e1.employee_id AS emp1_id, 
    CONCAT(e1.first_name, ' ', e1.last_name) AS emp1_name, 
    e2.employee_id AS emp2_id, 
    CONCAT(e2.first_name, ' ', e2.last_name) AS emp2_name, 
    d.department_name 
FROM Employees e1 
INNER JOIN Employees e2 ON e1.department_id = e2.department_id AND e1.employee_id < e2.employee_id 
INNER JOIN Departments d ON e1.department_id = d.department_id;
```

---

## Subqueries & Common Table Expressions (CTEs) (Q21 – Q30)

### 21. Find employees earning more than the company-wide average salary.
```sql
SELECT employee_id, first_name, last_name, salary 
FROM Employees 
WHERE salary > (SELECT AVG(salary) FROM Employees) 
ORDER BY salary DESC;
```

### 22. Find the second highest salary among all employees.
```sql
SELECT MAX(salary) AS second_highest_salary 
FROM Employees 
WHERE salary < (SELECT MAX(salary) FROM Employees);
```

### 23. Find the Nth highest salary (e.g., 3rd highest) using LIMIT/OFFSET.
```sql
SELECT DISTINCT salary 
FROM Employees 
ORDER BY salary DESC 
LIMIT 1 OFFSET 2;
```

### 24. Find the highest-earning employee in each department using correlated subquery.
```sql
SELECT e.department_id, e.first_name, e.last_name, e.salary 
FROM Employees e 
WHERE e.salary = (
    SELECT MAX(e2.salary) 
    FROM Employees e2 
    WHERE e2.department_id = e.department_id
);
```

### 25. Find customers who have placed at least one order for a product costing over $500.
```sql
SELECT customer_id, first_name, last_name 
FROM Customers 
WHERE customer_id IN (
    SELECT DISTINCT o.customer_id 
    FROM Orders o 
    INNER JOIN Products p ON o.product_id = p.product_id 
    WHERE p.price > 500.00
);
```

### 26. Using a CTE, find departments where average employee salary exceeds $130,000.
```sql
WITH DepartmentSalaries AS (
    SELECT department_id, AVG(salary) AS avg_sal 
    FROM Employees 
    GROUP BY department_id
)
SELECT d.department_name, ROUND(ds.avg_sal, 2) AS average_salary 
FROM DepartmentSalaries ds 
INNER JOIN Departments d ON ds.department_id = d.department_id 
WHERE ds.avg_sal > 130000.00;
```

### 27. Find products whose price is above the average price of their respective category.
```sql
SELECT p.product_id, p.product_name, p.category, p.price 
FROM Products p 
WHERE p.price > (
    SELECT AVG(p2.price) 
    FROM Products p2 
    WHERE p2.category = p.category
);
```

### 28. Identify duplicate emails in the Customers table (if any existed).
```sql
SELECT email, COUNT(*) AS count 
FROM Customers 
GROUP BY email 
HAVING COUNT(*) > 1;
```

### 29. Find the customer who has spent the maximum amount of money overall.
```sql
WITH CustomerSpending AS (
    SELECT customer_id, SUM(total_amount) AS total_spent 
    FROM Orders 
    GROUP BY customer_id
)
SELECT c.customer_id, c.first_name, c.last_name, cs.total_spent 
FROM CustomerSpending cs 
INNER JOIN Customers c ON cs.customer_id = c.customer_id 
WHERE cs.total_spent = (SELECT MAX(total_spent) FROM CustomerSpending);
```

### 30. Find employees who earn more than their department's average salary.
```sql
SELECT e.employee_id, e.first_name, e.salary, d.department_name 
FROM Employees e 
INNER JOIN Departments d ON e.department_id = d.department_id 
WHERE e.salary > (
    SELECT AVG(e2.salary) 
    FROM Employees e2 
    WHERE e2.department_id = e.department_id
);
```

---

## Window Functions & Analytics (Q31 – Q40)

### 31. Rank employees by salary within each department using `DENSE_RANK()`.
```sql
SELECT 
    employee_id, 
    department_id, 
    first_name, 
    salary, 
    DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS dept_salary_rank 
FROM Employees;
```

### 32. Find the top 2 highest earners in each department using window functions.
```sql
WITH RankedEmployees AS (
    SELECT 
        employee_id, 
        department_id, 
        first_name, 
        last_name, 
        salary, 
        DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rk 
    FROM Employees
)
SELECT employee_id, department_id, first_name, last_name, salary 
FROM RankedEmployees 
WHERE rk <= 2;
```

### 33. Calculate the running total of order amounts by order date.
```sql
SELECT 
    order_id, 
    order_date, 
    total_amount, 
    SUM(total_amount) OVER (ORDER BY order_date ASC) AS running_total 
FROM Orders;
```

### 34. Calculate each order's percentage contribution to the total company revenue.
```sql
SELECT 
    order_id, 
    total_amount, 
    ROUND((total_amount / SUM(total_amount) OVER ()) * 100, 2) AS pct_of_total_revenue 
FROM Orders;
```

### 35. Compare each employee's salary to the department average using `AVG() OVER()`.
```sql
SELECT 
    employee_id, 
    first_name, 
    department_id, 
    salary, 
    ROUND(AVG(salary) OVER (PARTITION BY department_id), 2) AS dept_avg_salary, 
    ROUND(salary - AVG(salary) OVER (PARTITION BY department_id), 2) AS diff_from_dept_avg 
FROM Employees;
```

### 36. Find the previous order amount for each customer using `LAG()`.
```sql
SELECT 
    customer_id, 
    order_id, 
    order_date, 
    total_amount, 
    LAG(total_amount) OVER (PARTITION BY customer_id ORDER BY order_date ASC) AS previous_order_amt 
FROM Orders;
```

### 37. Divide products into 4 price tiers using `NTILE(4)`.
```sql
SELECT 
    product_id, 
    product_name, 
    price, 
    NTILE(4) OVER (ORDER BY price ASC) AS price_quartile 
FROM Products;
```

### 38. Find the first order placed by each customer using `ROW_NUMBER()`.
```sql
WITH CustomerOrders AS (
    SELECT 
        order_id, 
        customer_id, 
        order_date, 
        ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date ASC) AS row_num 
    FROM Orders
)
SELECT order_id, customer_id, order_date 
FROM CustomerOrders 
WHERE row_num = 1;
```

### 39. Compare each product's price with the maximum price in its category.
```sql
SELECT 
    product_id, 
    product_name, 
    category, 
    price, 
    MAX(price) OVER (PARTITION BY category) AS max_category_price 
FROM Products;
```

### 40. Calculate the cumulative count of orders placed per customer over time.
```sql
SELECT 
    customer_id, 
    order_id, 
    order_date, 
    COUNT(*) OVER (PARTITION BY customer_id ORDER BY order_date ASC) AS cumulative_order_count 
FROM Orders;
```

---

## SDET Validation, Integrity & Edge Cases (Q41 – Q50)

### 41. Verify referential integrity: check for orphaned orders with non-existent customers.
```sql
SELECT o.order_id, o.customer_id 
FROM Orders o 
LEFT JOIN Customers c ON o.customer_id = c.customer_id 
WHERE c.customer_id IS NULL;
```

### 42. Verify referential integrity: check for orphaned employees with non-existent departments.
```sql
SELECT e.employee_id, e.department_id 
FROM Employees e 
LEFT JOIN Departments d ON e.department_id = d.department_id 
WHERE d.department_id IS NULL;
```

### 43. Audit check: find any orders where `total_amount` is negative or zero.
```sql
SELECT order_id, total_amount 
FROM Orders 
WHERE total_amount <= 0;
```

### 44. Data validation: check if any product SKU contains leading/trailing whitespace.
```sql
SELECT product_id, sku 
FROM Products 
WHERE sku != TRIM(sku);
```

### 45. Find customers who registered in 2025 but have not placed any order yet.
```sql
SELECT c.customer_id, c.first_name, c.last_name, c.created_at 
FROM Customers c 
LEFT JOIN Orders o ON c.customer_id = o.customer_id 
WHERE YEAR(c.created_at) = 2025 AND o.order_id IS NULL;
```

### 46. Check for duplicate SKUs in the Products table.
```sql
SELECT sku, COUNT(*) AS occurrences 
FROM Products 
GROUP BY sku 
HAVING COUNT(*) > 1;
```

### 47. Calculate monthly order volume and revenue for 2025.
```sql
SELECT 
    DATE_FORMAT(order_date, '%Y-%m') AS order_month, 
    COUNT(*) AS total_orders, 
    SUM(total_amount) AS monthly_revenue 
FROM Orders 
WHERE YEAR(order_date) = 2025 
GROUP BY DATE_FORMAT(order_date, '%Y-%m') 
ORDER BY order_month ASC;
```

### 48. Validate stock constraints: find products with stock quantity below 40 units.
```sql
SELECT product_id, sku, product_name, stock_quantity 
FROM Products 
WHERE stock_quantity < 40 
ORDER BY stock_quantity ASC;
```

### 49. Find the customer with the highest number of distinct product categories purchased.
```sql
SELECT 
    c.customer_id, 
    c.first_name, 
    c.last_name, 
    COUNT(DISTINCT p.category) AS distinct_categories 
FROM Customers c 
INNER JOIN Orders o ON c.customer_id = o.customer_id 
INNER JOIN Products p ON o.product_id = p.product_id 
GROUP BY c.customer_id, c.first_name, c.last_name 
ORDER BY distinct_categories DESC;
```

### 50. Data Quality Audit: verify all employee email domains match '@company.com'.
```sql
SELECT employee_id, first_name, email 
FROM Employees 
WHERE email NOT LIKE '%@company.com';
```
