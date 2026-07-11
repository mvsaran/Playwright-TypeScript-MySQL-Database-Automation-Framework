import mysql, { Pool, PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import * as dotenv from 'dotenv';

// Load environment variables from .env file into process.env
dotenv.config();

/**
 * DatabaseManager holds a singleton connection pool for MySQL operations.
 * Using a connection pool ensures efficient connection reuse, prevents connection
 * starvation, and provides automatic recovery from transient disconnects.
 */
export class DatabaseManager {
  private static pool: Pool | null = null;

  /**
   * Initializes and returns a MySQL Connection Pool using configuration from environment variables.
   * Connection pooling is crucial for performance and scalability as it reuses established TCP connections.
   */
  public static connect(): Pool {
    if (!DatabaseManager.pool) {
      DatabaseManager.pool = mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'playwright_demo',
        waitForConnections: true,
        connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
        queueLimit: 0,
        enableKeepAlive: true,
        keepAliveInitialDelay: 10000,
      });
      console.log(`[DatabaseManager] Successfully created MySQL Connection Pool for database: ${process.env.DB_NAME}`);
    }
    return DatabaseManager.pool;
  }

  /**
   * Gracefully closes all active connections in the pool.
   * Should be called during test teardown (afterAll) to allow Node.js process to exit cleanly.
   */
  public static async disconnect(): Promise<void> {
    if (DatabaseManager.pool) {
      await DatabaseManager.pool.end();
      DatabaseManager.pool = null;
      console.log('[DatabaseManager] Connection Pool closed successfully.');
    }
  }

  /**
   * Executes a parameterized SQL query using the connection pool.
   * Parameterized queries protect against SQL injection attacks by escaping parameters automatically.
   *
   * @param sql The SQL statement with ? placeholders
   * @param params Array of parameter values bound to the ? placeholders
   * @returns Promise containing rows or ResultSetHeader (for DML operations)
   */
  public static async execute<T = RowDataPacket[] | ResultSetHeader>(
    sql: string,
    params: any[] = []
  ): Promise<T> {
    const pool = DatabaseManager.connect();
    try {
      // execute() executes prepared statements safely
      const [result] = await pool.execute(sql, params);
      return result as T;
    } catch (error: any) {
      console.error(`[DatabaseManager ERROR] Failed to execute query:\nSQL: ${sql}\nParams: ${JSON.stringify(params)}`);
      console.error(`Error details: ${error.message}`);
      throw error;
    }
  }

  /**
   * Acquires a dedicated connection from the pool for multi-step operations or Transactions.
   * Remember to release the connection using connection.release() when finished.
   */
  public static async getConnection(): Promise<PoolConnection> {
    const pool = DatabaseManager.connect();
    try {
      const connection = await pool.getConnection();
      return connection;
    } catch (error: any) {
      console.error(`[DatabaseManager ERROR] Failed to acquire connection from pool: ${error.message}`);
      throw error;
    }
  }
}
