import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import * as db from "./db";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import { storagePut } from "./storage";
import { sdk } from "./_core/sdk";
import { ENV } from "./_core/env";

const productUpdateInput = z.object({
  productId: z.number().int().positive(),
  categoryId: z.number().int().positive().optional(),
  modelNumber: z.string().trim().min(1).max(80).regex(/^[A-Za-z0-9-]+$/, "Use letters, numbers, and hyphens only.").optional(),
  title: z.string().trim().min(1).max(220).optional(),
  description: z.string().trim().min(1).max(12_000).optional(),
  specifications: z.array(z.string().trim().min(1).max(400)).max(24).optional(),
  price: z.string().trim().max(40).nullable().optional(),
  isVisible: z.boolean().optional(),
  displayOrder: z.number().int().min(0).optional(),
});

const productCreateInput = z.object({
  categoryId: z.number().int().positive(),
  modelNumber: z.string().trim().min(1).max(80).regex(/^[A-Za-z0-9-]+$/, "Use letters, numbers, and hyphens only."),
  title: z.string().trim().min(1).max(220),
  description: z.string().trim().min(1).max(12_000),
  specifications: z.array(z.string().trim().min(1).max(400)).max(24),
  price: z.string().trim().max(40).nullable(),
  isVisible: z.boolean(),
  displayOrder: z.number().int().min(0),
});

const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"] as const;

export function isValidGtronAdminCredentials(input: { username: string; password: string }) {
  const expectedUsername = process.env.GTRON_ADMIN_USERNAME?.trim();
  const expectedPassword = process.env.GTRON_ADMIN_PASSWORD;
  return Boolean(expectedUsername && expectedPassword && input.username === expectedUsername && input.password === expectedPassword);
}

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  catalogue: router({
    categories: publicProcedure.query(() => db.listPublicCategories()),
    products: publicProcedure
      .input(z.object({ categorySlug: z.string().min(1).optional() }).optional())
      .query(({ input }) => db.listPublicProducts(input?.categorySlug)),
    product: publicProcedure
      .input(z.object({ modelNumber: z.string().trim().min(1).max(80) }))
      .query(({ input }) => db.getPublicProductByModel(input.modelNumber)),
  }),
  admin: router({
    credentialLogin: publicProcedure
      .input(z.object({ username: z.string().trim().min(1).max(80), password: z.string().min(1).max(200) }))
      .mutation(async ({ input, ctx }) => {
        if (!isValidGtronAdminCredentials(input)) {
          throw new Error("Invalid administrator credentials.");
        }
        const openId = "gtron-admin-local";
        await db.upsertUser({ openId, name: "GTRON Administrator", loginMethod: "credentials", role: "admin", lastSignedIn: new Date() });
        const token = await sdk.signSession({ openId, appId: ENV.appId, name: "GTRON Administrator" });
        ctx.res.cookie(COOKIE_NAME, token, getSessionCookieOptions(ctx.req));
        return { success: true } as const;
      }),
    products: router({
      list: adminProcedure.query(() => db.listAdminProducts()),
      exportCatalogue: adminProcedure.query(async () => ({
        exportedAt: new Date().toISOString(),
        categories: await db.listAdminCategories(),
        products: await db.listAdminProducts(),
      })),
      create: adminProcedure.input(productCreateInput).mutation(async ({ input }) => {
        const productId = await db.createAdminProduct({
          ...input,
          specifications: JSON.stringify(input.specifications),
          price: input.price?.trim() || null,
        });
        return { productId };
      }),
      update: adminProcedure.input(productUpdateInput).mutation(async ({ input }) => {
        const { productId, price, specifications, ...updates } = input;
        await db.updateAdminProduct(productId, {
          ...updates,
          ...(specifications !== undefined ? { specifications: JSON.stringify(specifications) } : {}),
          ...(price !== undefined ? { price: price?.trim() || null } : {}),
        });
        return { success: true } as const;
      }),
      uploadImage: adminProcedure
        .input(
          z.object({
            productId: z.number().int().positive(),
            fileName: z.string().trim().min(1).max(180),
            mimeType: z.enum(allowedImageTypes),
            base64: z.string().min(1).max(8_000_000),
          }),
        )
        .mutation(async ({ input }) => {
          const normalizedFileName = input.fileName.replace(/[^a-zA-Z0-9._-]/g, "-");
          const imageBuffer = Buffer.from(input.base64, "base64");
          if (imageBuffer.length === 0 || imageBuffer.length > 5_000_000) {
            throw new Error("Upload must be an image smaller than 5 MB.");
          }

          const { key, url } = await storagePut(
            `gtron/products/${input.productId}/${Date.now()}-${normalizedFileName}`,
            imageBuffer,
            input.mimeType,
          );
          await db.updateAdminProduct(input.productId, { imageKey: key, imageUrl: url });
          return { key, url };
        }),
    }),
    categories: router({
      list: adminProcedure.query(() => db.listAdminCategories()),
      update: adminProcedure
        .input(
          z.object({
            categoryId: z.number().int().positive(),
            displayOrder: z.number().int().min(0).optional(),
            isVisible: z.boolean().optional(),
          }),
        )
        .mutation(async ({ input }) => {
          const { categoryId, ...updates } = input;
          await db.updateAdminCategory(categoryId, updates);
          return { success: true } as const;
        }),
    }),
  }),
});

export type AppRouter = typeof appRouter;
