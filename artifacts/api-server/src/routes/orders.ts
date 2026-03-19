import { Router, type IRouter } from "express";
import { db, ordersTable, orderItemsTable, cartItemsTable, productsTable, addressesTable, usersTable } from "@workspace/db";
import { eq, and, desc, sql, count } from "drizzle-orm";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

async function formatOrder(order: any) {
  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
  const address = order.addressId ? await db.select().from(addressesTable).where(eq(addressesTable.id, order.addressId)).then(r => r[0]) : null;

  return {
    id: order.id,
    userId: order.userId,
    status: order.status,
    total: parseFloat(order.total),
    discount: parseFloat(order.discount ?? "0"),
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    trackingNumber: order.trackingNumber,
    estimatedDelivery: order.estimatedDelivery,
    createdAt: order.createdAt?.toISOString(),
    updatedAt: order.updatedAt?.toISOString(),
    deliveryAddress: order.deliveryAddress ?? (address ? {
      id: address.id, userId: address.userId, name: address.name, phone: address.phone,
      line1: address.line1, line2: address.line2, city: address.city,
      state: address.state, pincode: address.pincode, isDefault: address.isDefault,
    } : null),
    items: items.map(i => ({
      id: i.id,
      productId: i.productId,
      productName: i.productName,
      productImage: i.productImage,
      quantity: i.quantity,
      price: parseFloat(i.price),
      size: i.size,
      color: i.color,
      sellerId: i.sellerId,
      sellerName: i.sellerName,
      status: i.status,
    })),
  };
}

router.get("/orders", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const page = parseInt(String(req.query.page ?? "1"), 10);
  const limit = 10;
  const offset = (page - 1) * limit;

  const [{ total }] = await db.select({ total: count() }).from(ordersTable).where(eq(ordersTable.userId, user.id));
  const orders = await db.select().from(ordersTable)
    .where(eq(ordersTable.userId, user.id))
    .orderBy(desc(ordersTable.createdAt))
    .limit(limit).offset(offset);

  const formatted = await Promise.all(orders.map(formatOrder));

  res.json({ orders: formatted, total: Number(total), page, totalPages: Math.ceil(Number(total) / limit) });
});

router.post("/orders", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const { addressId, paymentMethod } = req.body;

  if (!addressId || !paymentMethod) {
    res.status(400).json({ error: "addressId and paymentMethod required" });
    return;
  }

  const cartItems = await db.select().from(cartItemsTable).where(eq(cartItemsTable.userId, user.id));
  if (cartItems.length === 0) {
    res.status(400).json({ error: "Cart is empty" });
    return;
  }

  const [address] = await db.select().from(addressesTable).where(and(eq(addressesTable.id, addressId), eq(addressesTable.userId, user.id)));
  if (!address) {
    res.status(400).json({ error: "Address not found" });
    return;
  }

  let total = 0;
  const orderItemsData = [];

  for (const item of cartItems) {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
    if (!product) continue;
    const [seller] = await db.select().from(usersTable).where(eq(usersTable.id, product.sellerId));
    const price = parseFloat(product.price);
    total += price * item.quantity;
    orderItemsData.push({
      productId: product.id,
      productName: product.name,
      productImage: product.images?.[0] ?? "",
      quantity: item.quantity,
      price: String(price),
      size: item.size,
      color: item.color,
      sellerId: product.sellerId,
      sellerName: seller?.name ?? "",
      status: "pending",
    });
  }

  const estimatedDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString("en-IN");

  const [order] = await db.insert(ordersTable).values({
    userId: user.id,
    total: String(total),
    discount: "0",
    addressId,
    deliveryAddress: {
      id: address.id, userId: address.userId, name: address.name, phone: address.phone,
      line1: address.line1, line2: address.line2, city: address.city,
      state: address.state, pincode: address.pincode, isDefault: address.isDefault,
    },
    paymentMethod,
    paymentStatus: paymentMethod === "cod" ? "pending" : "paid",
    estimatedDelivery: estimatedDate,
    status: "confirmed",
  }).returning();

  for (const item of orderItemsData) {
    await db.insert(orderItemsTable).values({ orderId: order.id, ...item });
  }

  await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, user.id));

  const formatted = await formatOrder(order);
  res.status(201).json(formatted);
});

router.get("/orders/:id", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, id));

  if (!order || (order.userId !== user.id && user.role !== "admin")) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(await formatOrder(order));
});

router.put("/orders/:id", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, id));

  if (!order || (order.userId !== user.id && user.role !== "admin" && user.role !== "seller")) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  const { status, trackingNumber } = req.body;
  const updates: any = { status };
  if (trackingNumber) updates.trackingNumber = trackingNumber;

  const [updated] = await db.update(ordersTable).set(updates).where(eq(ordersTable.id, id)).returning();
  res.json(await formatOrder(updated));
});

export default router;
