import { readFile } from "node:fs/promises";
import mysql from "mysql2/promise";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required to load the catalogue seed data.");
}

const sql = await readFile("drizzle/catalogue-seed.sql", "utf8");
const connection = await mysql.createConnection({
  uri: databaseUrl,
  multipleStatements: true,
});

try {
  await connection.query(sql);
  const [[categoryCount]] = await connection.query("SELECT COUNT(*) AS count FROM categories");
  const [[productCount]] = await connection.query("SELECT COUNT(*) AS count FROM products");
  console.log(`Loaded ${categoryCount.count} categories and ${productCount.count} products.`);
} finally {
  await connection.end();
}
