import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { specificationContentByModel } from "./catalogue-specifications.mjs";

const cataloguePath = "/home/ubuntu/gtron/GTRON_web_catalog_with_descriptions.md";
const uploadLogPath = "/home/ubuntu/gtron/product_image_uploads.txt";
const outputPath = resolve("drizzle/catalogue-seed.sql");

const slugify = value =>
  value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const sqlValue = value => {
  if (value === null || value === undefined) return "NULL";
  return `'${String(value).replaceAll("'", "''")}'`;
};

const titleFromDescription = description => {
  const prefix = description.split(" product photo")[0] ?? "";
  const title = prefix
    .replace(/^GTRON\s*/i, "")
    .replace(/\s+—\s+.*$/, "")
    .trim();
  return title ? `GTRON ${title}` : "GTRON Catalogue Product";
};

const [catalogue, uploadLog] = await Promise.all([
  readFile(cataloguePath, "utf8"),
  readFile(uploadLogPath, "utf8"),
]);

const detailDescriptionByModel = new Map(
  catalogue
    .split("\n### ")
    .slice(1)
    .map(section => {
      const [modelNumber] = section.split("\n", 1);
      const description = section.match(/^- \*\*Description:\*\* (.+)$/m)?.[1]?.trim();
      return [modelNumber.trim(), description];
    })
    .filter(([, description]) => Boolean(description)),
);

const imageByModel = new Map();
for (const match of uploadLog.matchAll(/Storage Path: (\/manus-storage\/([^\n]+))/g)) {
  const url = match[1].trim();
  const filename = match[2].trim();
  const model = filename.replace(/_[a-f0-9]{8}\.jpg$/i, "");
  imageByModel.set(model, { url, key: filename });
}

const rows = catalogue
  .split("\n")
  .map(line => line.match(/^\| \*\*(.+?)\*\* \| (.+?) \| (.+?) \| \(add price\) \|$/))
  .filter(Boolean)
  .map(([, modelNumber, categoryName, description]) => {
    const specificationContent = specificationContentByModel.get(modelNumber);
    const resolvedDescription = specificationContent?.description ?? detailDescriptionByModel.get(modelNumber) ?? description;
    return {
      modelNumber,
      categoryName,
      description: resolvedDescription,
      specifications: specificationContent?.specifications ?? null,
      title: titleFromDescription(resolvedDescription),
      image: imageByModel.get(modelNumber) ?? null,
    };
  });

if (rows.length !== 67) {
  throw new Error(`Expected 67 ZIP catalogue rows, found ${rows.length}.`);
}

const categories = [...new Map(rows.map(row => [row.categoryName, slugify(row.categoryName)])).entries()];
const categoryIdByName = new Map(categories.map(([name], index) => [name, index + 1]));

const categoryValues = categories
  .map(([name, slug], index) => `(${sqlValue(name)}, ${sqlValue(slug)}, ${index + 1}, true)`)
  .join(",\n");

const productValues = rows
  .map((row, index) => {
    const categoryId = categoryIdByName.get(row.categoryName);
    return `(${categoryId}, ${sqlValue(row.modelNumber)}, ${sqlValue(row.title)}, ${sqlValue(row.description)}, ${sqlValue(row.specifications ? JSON.stringify(row.specifications) : null)}, NULL, ${sqlValue(row.image?.url ?? null)}, ${sqlValue(row.image?.key ?? null)}, true, ${index + 1})`;
  })
  .join(",\n");

const sql = `-- Generated from the user-provided Web.zip catalogue documentation and project image-upload log.\n\nINSERT INTO categories (name, slug, displayOrder, isVisible)\nVALUES\n${categoryValues}\nON DUPLICATE KEY UPDATE\n  name = VALUES(name),\n  displayOrder = VALUES(displayOrder),\n  isVisible = VALUES(isVisible);\n\nINSERT INTO products (categoryId, modelNumber, title, description, specifications, price, imageUrl, imageKey, isVisible, displayOrder)\nVALUES\n${productValues}\nON DUPLICATE KEY UPDATE\n  categoryId = VALUES(categoryId),\n  title = VALUES(title),\n  description = VALUES(description),\n  specifications = COALESCE(VALUES(specifications), products.specifications),\n  imageUrl = COALESCE(products.imageUrl, VALUES(imageUrl)),\n  imageKey = COALESCE(products.imageKey, VALUES(imageKey)),\n  isVisible = VALUES(isVisible),\n  displayOrder = VALUES(displayOrder);\n`;

await writeFile(outputPath, sql, "utf8");
console.log(`Created ${outputPath} with ${categories.length} categories and ${rows.length} products.`);
