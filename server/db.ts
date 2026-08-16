import { and, asc, eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { categories, InsertUser, products, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function listPublicCategories() {
  const db = await getDb();
  if (!db) return [];

  return db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      displayOrder: categories.displayOrder,
      productCount: sql<number>`count(${products.id})`.mapWith(Number),
    })
    .from(categories)
    .leftJoin(
      products,
      and(eq(products.categoryId, categories.id), eq(products.isVisible, true)),
    )
    .where(eq(categories.isVisible, true))
    .groupBy(categories.id, categories.name, categories.slug, categories.displayOrder)
    .orderBy(asc(categories.displayOrder), asc(categories.name));
}

export async function listPublicProducts(categorySlug?: string) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [eq(products.isVisible, true), eq(categories.isVisible, true)];
  if (categorySlug) conditions.push(eq(categories.slug, categorySlug));

  return db
    .select({
      id: products.id,
      modelNumber: products.modelNumber,
      title: products.title,
      description: products.description,
      specifications: products.specifications,
      price: products.price,
      imageUrl: products.imageUrl,
      categoryId: categories.id,
      categoryName: categories.name,
      categorySlug: categories.slug,
      displayOrder: products.displayOrder,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(and(...conditions))
    .orderBy(asc(categories.displayOrder), asc(products.displayOrder), asc(products.modelNumber));
}

export async function getPublicProductByModel(modelNumber: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select({
      id: products.id,
      modelNumber: products.modelNumber,
      title: products.title,
      description: products.description,
      specifications: products.specifications,
      price: products.price,
      imageUrl: products.imageUrl,
      categoryId: categories.id,
      categoryName: categories.name,
      categorySlug: categories.slug,
      displayOrder: products.displayOrder,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(
      and(
        eq(products.modelNumber, modelNumber),
        eq(products.isVisible, true),
        eq(categories.isVisible, true),
      ),
    )
    .limit(1);

  return result[0];
}

export async function listAdminCategories() {
  const db = await getDb();
  if (!db) return [];

  return db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      displayOrder: categories.displayOrder,
      isVisible: categories.isVisible,
      productCount: sql<number>`count(${products.id})`.mapWith(Number),
    })
    .from(categories)
    .leftJoin(products, eq(products.categoryId, categories.id))
    .groupBy(categories.id, categories.name, categories.slug, categories.displayOrder, categories.isVisible)
    .orderBy(asc(categories.displayOrder), asc(categories.name));
}

export async function listAdminProducts() {
  const db = await getDb();
  if (!db) return [];

  return db
    .select({
      id: products.id,
      categoryId: products.categoryId,
      categoryName: categories.name,
      modelNumber: products.modelNumber,
      title: products.title,
      description: products.description,
      specifications: products.specifications,
      price: products.price,
      imageUrl: products.imageUrl,
      imageKey: products.imageKey,
      isVisible: products.isVisible,
      displayOrder: products.displayOrder,
      updatedAt: products.updatedAt,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .orderBy(asc(categories.displayOrder), asc(products.displayOrder), asc(products.modelNumber));
}

export async function updateAdminProduct(
  productId: number,
  updates: Partial<{
    categoryId: number;
    modelNumber: string;
    title: string;
    description: string;
    specifications: string | null;
    price: string | null;
    isVisible: boolean;
    displayOrder: number;
    imageUrl: string | null;
    imageKey: string | null;
  }>,
) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  if (Object.keys(updates).length === 0) return;

  await db.update(products).set(updates).where(eq(products.id, productId));
}

export async function createAdminProduct(product: {
  categoryId: number;
  modelNumber: string;
  title: string;
  description: string;
  specifications: string | null;
  price: string | null;
  isVisible: boolean;
  displayOrder: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");

  const result = await db.insert(products).values(product);
  return Number((result as unknown as [{ insertId: number }])[0].insertId);
}

export async function updateAdminCategory(
  categoryId: number,
  updates: Partial<{ displayOrder: number; isVisible: boolean }>,
) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  if (Object.keys(updates).length === 0) return;

  await db.update(categories).set(updates).where(eq(categories.id, categoryId));
}
