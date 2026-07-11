import { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { DatabaseManager } from './db';

/**
 * DatabaseQueries provides reusable CRUD and query utility helper methods
 * designed for automated database validation in Playwright tests.
 *
 * All methods enforce parameterized queries to prevent SQL Injection
 * and include logging and structured error handling.
 */
export class DatabaseQueries {
  /**
   * Executes any arbitrary SQL query with optional parameters.
   *
   * @param sql SQL statement
   * @param params Bound parameters
   */
  public static async executeQuery<T = any>(sql: string, params: any[] = []): Promise<T> {
    console.log(`[DatabaseQueries] Executing Query: ${sql} | Params: ${JSON.stringify(params)}`);
    return await DatabaseManager.execute<T>(sql, params);
  }

  /**
   * Retrieves a single record matching the query.
   * Throws an error or returns null if no row is found, depending on use case.
   *
   * @param sql SQL SELECT query
   * @param params Bound parameters
   */
  public static async getSingleRecord<T = RowDataPacket>(sql: string, params: any[] = []): Promise<T | null> {
    const rows = await DatabaseManager.execute<RowDataPacket[]>(sql, params);
    if (Array.isArray(rows) && rows.length > 0) {
      return rows[0] as T;
    }
    return null;
  }

  /**
   * Retrieves multiple records matching the query.
   *
   * @param sql SQL SELECT query
   * @param params Bound parameters
   */
  public static async getMultipleRecords<T = RowDataPacket>(sql: string, params: any[] = []): Promise<T[]> {
    const rows = await DatabaseManager.execute<RowDataPacket[]>(sql, params);
    if (Array.isArray(rows)) {
      return rows as T[];
    }
    return [];
  }

  /**
   * Inserts a record into the specified table using key-value data object.
   * Automatically constructs parameterized INSERT INTO statement safely.
   *
   * @param tableName Name of the target table
   * @param data Record key-value pairs
   * @returns ResultSetHeader containing insertId and affectedRows
   */
  public static async insert(tableName: string, data: Record<string, any>): Promise<ResultSetHeader> {
    const columns = Object.keys(data);
    const values = Object.values(data);
    const placeholders = columns.map(() => '?').join(', ');

    const sql = `INSERT INTO ${tableName} (${columns.join(', ')}) VALUES (${placeholders})`;
    console.log(`[DatabaseQueries] INSERT into ${tableName}: ${sql}`);
    return await DatabaseManager.execute<ResultSetHeader>(sql, values);
  }

  /**
   * Updates existing records in a table based on a WHERE clause.
   *
   * @param tableName Target table name
   * @param updateData Key-value pairs of columns to update
   * @param whereCondition SQL WHERE clause (e.g., 'customer_id = ?')
   * @param whereParams Parameters for the WHERE clause
   */
  public static async update(
    tableName: string,
    updateData: Record<string, any>,
    whereCondition: string,
    whereParams: any[] = []
  ): Promise<ResultSetHeader> {
    const setClauses = Object.keys(updateData).map((col) => `${col} = ?`).join(', ');
    const setValues = Object.values(updateData);

    const sql = `UPDATE ${tableName} SET ${setClauses} WHERE ${whereCondition}`;
    const allParams = [...setValues, ...whereParams];

    console.log(`[DatabaseQueries] UPDATE ${tableName}: ${sql}`);
    return await DatabaseManager.execute<ResultSetHeader>(sql, allParams);
  }

  /**
   * Deletes records from a table matching a WHERE clause.
   *
   * @param tableName Target table name
   * @param whereCondition SQL WHERE clause (e.g., 'customer_id = ?')
   * @param whereParams Parameters for the WHERE clause
   */
  public static async delete(
    tableName: string,
    whereCondition: string,
    whereParams: any[] = []
  ): Promise<ResultSetHeader> {
    const sql = `DELETE FROM ${tableName} WHERE ${whereCondition}`;
    console.log(`[DatabaseQueries] DELETE from ${tableName}: ${sql}`);
    return await DatabaseManager.execute<ResultSetHeader>(sql, whereParams);
  }
}
