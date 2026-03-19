import { Router, type IRouter } from "express";
import { db, cartItemsTable, productsTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

async function buildCart(userId: number) {
  const items = await db.select().from(cartItemsTable).where(eq(cartItemsTable.userId, userId));

  const enriched = await Promise.all(items.map(async (item) => {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
    const [seller] = product ? await db.select().from(usersTable).where(eq(usersTable.id, product.sellerId)) : [null];
    if (!product) return null;
    return {
      id: item.id,
      productId: item.productId,
      productName: product.name,
      productImage: product.images?.[0] ?? "",
      price: parseFloat(product.price),
      originalPrice: product.originalPrice ? parseFloat(product.originalPrice) : parseFloat(product.price),
      quantity: item.quantity,
      size: item.size,
      color: item.color,
      sellerId: product.sellerId,
      sellerName: seller?.name ?? "",
      stock: product.stock,
    };
  }));

  const validItems = enriched.filter(Boolean) as NonNullable<(typeof enriched)[number]>[];
  const total = validItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const originalTotal = validItems.reduce((s, i) => s + i.originalPrice * i.quantity, 0);
  const discount = originalTotal - total;

  return {
    items: validItems,
    total,
    originalTotal,
    discount,
    itemCount: validItems.reduce((s, i) => s + i.quantity, 0),
  };
}

router.get("/cart", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  res.json(await buildCart(user.id));
});

router.post("/cart", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const { productId, quantity, size, color } = req.body;

  if (!productId || !quantity) {
    res.status(400).json({ error: "productId and quantity required" });
    return;
  }

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, parseInt(productId, 10)));
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const [existing] = await db.select().from(cartItemsTable).where(
    and(eq(cartItemsTable.userId, user.id), eq(cartItemsTable.productId, product.id))
  );

  if (existing) {
    await db.update(cartItemsTable).set({ quantity: existing.quantity + quantity }).where(eq(cartItemsTable.id, existing.id));
  } else {
    await db.insert(cartItemsTable).values({ userId: user.id, productId: product.id, quantity, size, color });
  }

  res.json(await buildCart(user.id));
});

router.put("/cart/:itemId", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const itemId = parseInt(Array.isArray(req.params.itemId) ? req.params.itemId[0] : req.params.itemId, 10);
  const { quantity } = req.body;

  if (quantity === undefined) {
    res.status(400).json({ error: "quantity required" });
    return;
  }

  const [item] = await db.select().from(cartItemsTable).where(eq(cartItemsTable.id, itemId));
  if (!item || item.userId !== user.id) {
    res.status(404).json({ error: "Cart item not found" });
    return;
  }

  if (quantity <= 0) {
    await db.delete(cartItemsTable).where(eq(cartItemsTable.id, itemId));
  } else {
    await db.update(cartItemsTable).set({ quantity }).where(eq(cartItemsTable.id, itemId));
  }

  res.json(await buildCart(user.id));
});

router.delete("/cart/:itemId", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const itemId = parseInt(Array.isArray(req.params.itemId) ? req.params.itemId[0] : req.params.itemId, 10);
  const [item] = await db.select().from(cartItemsTable).where(eq(cartItemsTable.id, itemId));
  if (!item || item.userId !== user.id) {
    res.status(404).json({ error: "Cart item not found" });
    return;
  }
  await db.delete(cartItemsTable).where(eq(cartItemsTable.id, itemId));
  res.json(await buildCart(user.id));
});

router.delete("/cart", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, user.id));
  res.json({ success: true, message: "Cart cleared" });
});

export default router;
