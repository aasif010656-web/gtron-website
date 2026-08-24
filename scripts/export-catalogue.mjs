import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import mysql from "mysql2/promise";

const outputPath = resolve(process.argv[2] ?? "transfer/catalogue-backup.json");

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required to export the catalogue backup.");
}

const connection = await mysql.createConnection(process.env.DATABASE_URL);

try {
  const [categories] = await connection.query(
    "SELECT id, name, slug, displayOrder, isVisible FROM categories ORDER BY displayOrder ASC, id ASC"
  );
  const [products] = await connection.query(
    "SELECT id, categoryId, modelNumber, title, description, specifications, price, imageUrl, imageKey, isVisible, displayOrder FROM products ORDER BY categoryId ASC, displayOrder ASC, id ASC"
  );

  const backup = {
    format: "gtron-catalogue-backup-v1",
    exportedAt: new Date().toISOString(),
    categories,
    products,
  };

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(backup, null, 2)}\n`, "utf8");
  console.log(
    `Exported ${categories.length} categories and ${products.length} products to ${outputPath}`
  );
} finally {
  await connection.end();
}
