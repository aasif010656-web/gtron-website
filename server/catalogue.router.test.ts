import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const catalogueDb = vi.hoisted(() => ({
  listPublicCategories: vi.fn(),
  listPublicProducts: vi.fn(),
  getPublicProductByModel: vi.fn(),
  listAdminProducts: vi.fn(),
  listAdminCategories: vi.fn(),
  createAdminProduct: vi.fn(),
  updateAdminProduct: vi.fn(),
  updateAdminCategory: vi.fn(),
}));

const catalogueStorage = vi.hoisted(() => ({ storagePut: vi.fn() }));

vi.mock("./db", () => catalogueDb);
vi.mock("./storage", () => catalogueStorage);

import { appRouter } from "./routers";

function createContext(role: "admin" | "user" | null): TrpcContext {
  const user = role
    ? {
        id: 1,
        openId: "catalogue-test-user",
        email: "catalogue@example.com",
        name: "Catalogue Tester",
        loginMethod: "manus" as const,
        role,
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      }
    : null;

  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

describe("catalogue router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns public category and filtered product data", async () => {
    const categories = [{ id: 2, name: "Blenders & Juicers", slug: "blenders-and-juicers", displayOrder: 2, productCount: 10 }];
    const products = [{ id: 6, modelNumber: "GT-1000JBR", title: "GTRON Juicer Blender" }];
    catalogueDb.listPublicCategories.mockResolvedValue(categories);
    catalogueDb.listPublicProducts.mockResolvedValue(products);
    const caller = appRouter.createCaller(createContext(null));

    await expect(caller.catalogue.categories()).resolves.toEqual(categories);
    await expect(caller.catalogue.products({ categorySlug: "blenders-and-juicers" })).resolves.toEqual(products);
    expect(catalogueDb.listPublicProducts).toHaveBeenCalledWith("blenders-and-juicers");
  });

  it("exports the admin catalogue and rejects non-admin access", async () => {
    const backup = [{ id: 6, modelNumber: "GT-1000JBR", title: "GTRON Juicer Blender" }];
    catalogueDb.listAdminProducts.mockResolvedValue(backup);
    const adminCaller = appRouter.createCaller(createContext("admin"));
    await expect(adminCaller.admin.products.exportCatalogue()).resolves.toMatchObject({ products: backup });
    expect(catalogueDb.listAdminProducts).toHaveBeenCalledTimes(1);

    const userCaller = appRouter.createCaller(createContext("user"));
    await expect(userCaller.admin.products.exportCatalogue()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("rejects product edits from non-admin users", async () => {
    const caller = appRouter.createCaller(createContext("user"));

    await expect(caller.admin.products.update({ productId: 6, price: "12.990 KD" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(catalogueDb.updateAdminProduct).not.toHaveBeenCalled();
  });

  it("normalizes a cleared price to null when an admin saves a product", async () => {
    catalogueDb.updateAdminProduct.mockResolvedValue(undefined);
    const caller = appRouter.createCaller(createContext("admin"));

    await expect(caller.admin.products.update({ productId: 6, modelNumber: "GT-1000JBR", title: "GTRON Juicer Blender", price: "   " })).resolves.toEqual({ success: true });
    expect(catalogueDb.updateAdminProduct).toHaveBeenCalledWith(6, {
      modelNumber: "GT-1000JBR",
      title: "GTRON Juicer Blender",
      price: null,
    });
  });

  it("creates a new product with normalized specifications and price for an admin", async () => {
    catalogueDb.createAdminProduct.mockResolvedValue(79);
    const caller = appRouter.createCaller(createContext("admin"));

    await expect(caller.admin.products.create({
      categoryId: 2,
      modelNumber: "GT-9999",
      title: "GTRON Test Blender",
      description: "A catalogue test product.",
      specifications: ["1000W", "1.5L jar"],
      price: " 14.990 KD ",
      isVisible: true,
      displayOrder: 99,
    })).resolves.toEqual({ productId: 79 });

    expect(catalogueDb.createAdminProduct).toHaveBeenCalledWith({
      categoryId: 2,
      modelNumber: "GT-9999",
      title: "GTRON Test Blender",
      description: "A catalogue test product.",
      specifications: JSON.stringify(["1000W", "1.5L jar"]),
      price: "14.990 KD",
      isVisible: true,
      displayOrder: 99,
    });
  });

  it("rejects product creation from non-admin users", async () => {
    const caller = appRouter.createCaller(createContext("user"));

    await expect(caller.admin.products.create({
      categoryId: 2,
      modelNumber: "GT-9999",
      title: "GTRON Test Blender",
      description: "A catalogue test product.",
      specifications: [],
      price: null,
      isVisible: true,
      displayOrder: 99,
    })).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(catalogueDb.createAdminProduct).not.toHaveBeenCalled();
  });

  it("rejects unsupported product-image formats before storage is called", async () => {
    const caller = appRouter.createCaller(createContext("admin"));

    await expect(caller.admin.products.uploadImage({
      productId: 6,
      fileName: "unapproved.gif",
      mimeType: "image/gif" as never,
      base64: "dGVzdA==",
    })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(catalogueStorage.storagePut).not.toHaveBeenCalled();
  });
});
