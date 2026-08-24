import { appRouter } from "../server/routers.ts";
import { getUserByOpenId, listAdminProducts } from "../server/db.ts";

const ownerOpenId = process.env.OWNER_OPEN_ID;
if (!ownerOpenId)
  throw new Error("OWNER_OPEN_ID is not available for admin verification.");

const owner = await getUserByOpenId(ownerOpenId);
if (!owner || owner.role !== "admin") {
  throw new Error(
    "The GTRON owner account must have admin access before this verification runs."
  );
}

const products = await listAdminProducts();
const target = products.find(product => product.isVisible);
if (!target)
  throw new Error(
    "No visible catalogue product is available for verification."
  );

const context = {
  user: owner,
  req: { protocol: "https", headers: {} },
  res: { clearCookie: () => undefined },
};
const caller = appRouter.createCaller(context);
const originalPrice = target.price;
const verificationPrice = "__GTRON_PUBLIC_SYNC_TEST__";

try {
  await caller.admin.products.update({
    productId: target.id,
    price: verificationPrice,
  });
  const publicProduct = await caller.catalogue.product({
    modelNumber: target.modelNumber,
  });
  if (!publicProduct || publicProduct.price !== verificationPrice) {
    throw new Error(
      "The public catalogue did not return the updated admin price."
    );
  }

  console.log(`Verified admin-to-public price sync for ${target.modelNumber}.`);
} finally {
  await caller.admin.products.update({
    productId: target.id,
    price: originalPrice,
  });
}

const restoredProduct = await caller.catalogue.product({
  modelNumber: target.modelNumber,
});
if (!restoredProduct || restoredProduct.price !== originalPrice) {
  throw new Error("The test price was not restored after verification.");
}

console.log(`Restored the original price for ${target.modelNumber}.`);
