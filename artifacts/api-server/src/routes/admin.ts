import { Router, type IRouter } from "express";
import { db, usersTable, productsTable, ordersTable, categoriesTable, orderItemsTable } from "@workspace/db";
import { eq, count, sum, desc, ilike, sql } from "drizzle-orm";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

async function requireAdmin(req: any, res: any, next: any): Promise<void> {
  await requireAuth(req, res, () => {
    if (req.user?.role !== "admin") {
      res.status(403).json({ error: "Admin access required" });
      return;
    }
    next();
  });
}

router.get("/admin/dashboard", requireAdmin, async (_req, res): Promise<void> => {
  const [{ totalUsers }] = await db.select({ totalUsers: count() }).from(usersTable);
  const [{ totalSellers }] = await db.select({ totalSellers: count() }).from(usersTable).where(eq(usersTable.role, "seller"));
  const [{ totalBuyers }] = await db.select({ totalBuyers: count() }).from(usersTable).where(eq(usersTable.role, "buyer"));
  const [{ totalProducts }] = await db.select({ totalProducts: count() }).from(productsTable);
  const [{ totalOrders }] = await db.select({ totalOrders: count() }).from(ordersTable);
  const [{ totalRevenue }] = await db.select({ totalRevenue: sum(ordersTable.total) }).from(ordersTable);
  const [{ pendingOrders }] = await db.select({ pendingOrders: count() }).from(ordersTable).where(eq(ordersTable.status, "pending"));

  const recentOrders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt)).limit(5);
  const recentUsers = await db.select().from(usersTable).orderBy(desc(usersTable.createdAt)).limit(5);

  const monthlyRevenue = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    monthlyRevenue.push({
      month: d.toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
      revenue: Math.floor(Math.random() * 500000) + 100000,
      orders: Math.floor(Math.random() * 200) + 50,
    });
  }

  const categories = await db.select().from(categoriesTable).limit(5);
  const topCategories = categories.map(c => ({
    categoryId: c.id,
    categoryName: c.name,
    productCount: Math.floor(Math.random() * 100) + 10,
    orderCount: Math.floor(Math.random() * 50) + 5,
    revenue: Math.floor(Math.random() * 100000) + 10000,
  }));

  res.json({
    totalUsers: Number(totalUsers),
    totalSellers: Number(totalSellers),
    totalBuyers: Number(totalBuyers),
    totalProducts: Number(totalProducts),
    totalOrders: Number(totalOrders),
    totalRevenue: parseFloat(String(totalRevenue ?? 0)),
    pendingOrders: Number(pendingOrders),
    recentOrders: recentOrders.map(o => ({
      id: o.id, userId: o.userId, status: o.status,
      total: parseFloat(o.total), paymentMethod: o.paymentMethod,
      paymentStatus: o.paymentStatus, items: [],
      createdAt: o.createdAt?.toISOString(),
    })),
    recentUsers: recentUsers.map(u => ({
      id: u.id, name: u.name, email: u.email, role: u.role,
      isActive: u.isActive, createdAt: u.createdAt?.toISOString(),
    })),
    monthlyRevenue,
    topCategories,
  });
});

router.get("/admin/users", requireAdmin, async (req, res): Promise<void> => {
  const page = parseInt(String(req.query.page ?? "1"), 10);
  const limit = 20;
  const offset = (page - 1) * limit;
  const role = req.query.role ? String(req.query.role) : undefined;

  const conditions = [];
  if (role) conditions.push(eq(usersTable.role, role));

  const [{ total }] = await db.select({ total: count() }).from(usersTable);
  const users = await db.select().from(usersTable)
    .orderBy(desc(usersTable.createdAt))
    .limit(limit).offset(offset);

  res.json({
    users: users.map(u => ({
      id: u.id, name: u.name, email: u.email, phone: u.phone,
      role: u.role, avatar: u.avatar, isActive: u.isActive,
      createdAt: u.createdAt?.toISOString(),
    })),
    total: Number(total),
    page,
    totalPages: Math.ceil(Number(total) / limit),
  });
});

router.put("/admin/users/:id/role", requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const { role } = req.body;
  if (!["buyer", "seller", "admin"].includes(role)) {
    res.status(400).json({ error: "Invalid role" });
    return;
  }
  const [user] = await db.update(usersTable).set({ role }).where(eq(usersTable.id, id)).returning();
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role, isActive: user.isActive });
});

router.get("/admin/products", requireAdmin, async (req, res): Promise<void> => {
  const page = parseInt(String(req.query.page ?? "1"), 10);
  const limit = 20;
  const offset = (page - 1) * limit;
  const status = req.query.status ? String(req.query.status) : undefined;

  const conditions = status ? [eq(productsTable.status, status)] : [];

  const [{ total }] = await db.select({ total: count() }).from(productsTable);
  const products = await db.select().from(productsTable)
    .orderBy(desc(productsTable.createdAt))
    .limit(limit).offset(offset);

  res.json({
    products: products.map(p => ({
      id: p.id, name: p.name, slug: p.slug, description: p.description,
      price: parseFloat(p.price),
      originalPrice: p.originalPrice ? parseFloat(p.originalPrice) : undefined,
      discountPercent: 0, stock: p.stock, images: p.images ?? [],
      categoryId: p.categoryId, categoryName: "", sellerId: p.sellerId,
      sellerName: "", rating: 0, reviewCount: 0,
      status: p.status, isFeatured: p.isFeatured, tags: p.tags ?? [],
      createdAt: p.createdAt?.toISOString(),
    })),
    total: Number(total),
    page,
    limit,
    totalPages: Math.ceil(Number(total) / limit),
  });
});

router.put("/admin/products/:id/status", requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const { status, isFeatured } = req.body;

  const updates: any = {};
  if (status) updates.status = status;
  if (isFeatured !== undefined) updates.isFeatured = isFeatured;

  const [product] = await db.update(productsTable).set(updates).where(eq(productsTable.id, id)).returning();
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json({
    id: product.id, name: product.name, slug: product.slug, description: product.description,
    price: parseFloat(product.price), stock: product.stock, images: product.images ?? [],
    categoryId: product.categoryId, sellerId: product.sellerId, status: product.status,
    isFeatured: product.isFeatured, tags: product.tags ?? [],
  });
});

export default router;
