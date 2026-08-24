import { appRouter } from "../server/routers.ts";
import {
  getUserByOpenId,
  listAdminProducts,
  updateAdminProduct,
} from "../server/db.ts";

const onePixelPng =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL3zgAAAABJRU5ErkJggg==";
const ownerOpenId = process.env.OWNER_OPEN_ID;
if (!ownerOpenId)
  throw new Error("OWNER_OPEN_ID is not available for admin verification.");

const owner = await getUserByOpenId(ownerOpenId);
if (!owner || owner.role !== "admin")
  throw new Error(
    "The GTRON owner account must have admin access before this verification runs."
  );

const products = await listAdminProducts();
const target = products.find(product => product.isVisible && product.imageUrl);
if (!target)
  throw new Error("No visible product image is available for verification.");

const originalImageUrl = target.imageUrl;
const originalImageKey = target.imageKey;
const caller = appRouter.createCaller({
  user: owner,
  req: { protocol: "https", headers: {} },
  res: { clearCookie: () => undefined },
});

try {
  const uploaded = await caller.admin.products.uploadImage({
    productId: target.id,
    fileName: "admin-upload-verification.png",
    mimeType: "image/png",
    base64: onePixelPng,
  });
  const publicProduct = await caller.catalogue.product({
    modelNumber: target.modelNumber,
  });
  if (!publicProduct || publicProduct.imageUrl !== uploaded.url) {
    throw new Error(
      "The public catalogue did not return the replacement image URL."
    );
  }
  console.log(
    `Verified admin image replacement sync for ${target.modelNumber}.`
  );
} finally {
  await updateAdminProduct(target.id, {
    imageUrl: originalImageUrl,
    imageKey: originalImageKey,
  });
}

const restoredProduct = await caller.catalogue.product({
  modelNumber: target.modelNumber,
});
if (!restoredProduct || restoredProduct.imageUrl !== originalImageUrl) {
  throw new Error(
    "The original product image was not restored after verification."
  );
}

console.log(`Restored the original image for ${target.modelNumber}.`);
