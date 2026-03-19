import { Router, type IRouter } from "express";
import { db, productsTable, usersTable, categoriesTable, reviewsTable } from "@workspace/db";
import { eq, and, gte, lte, ilike, desc, asc, inArray, sql, avg, count } from "drizzle-orm";
import { requireAuth, optionalAuth } from "../lib/auth";

const router: IRouter = Router();

function formatProduct(p: any, sellerName?: string, categoryName?: string, rating?: number, reviewCount?: number) {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    price: parseFloat(p.price),
    originalPrice: p.originalPrice ? parseFloat(p.originalPrice) : undefined,
    discountPercent: p.originalPrice ? Math.round((1 - parseFloat(p.price) / parseFloat(p.originalPrice)) * 100) : 0,
    stock: p.stock,
    images: p.images ?? [],
    categoryId: p.categoryId,
    categoryName: categoryName ?? "",
    sellerId: p.sellerId,
    sellerName: sellerName ?? "",
    rating: rating ?? 0,
    reviewCount: reviewCount ?? 0,
    status: p.status,
    isFeatured: p.isFeatured,
    tags: p.tags ?? [],
    createdAt: p.createdAt?.toISOString(),
  };
}

router.get("/products/featured", async (_req, res): Promise<void> => {
  const products = await db
    .select()
    .from(productsTable)
    .where(and(eq(productsTable.isFeatured, true), eq(productsTable.status, "active")))
    .limit(12);

  const sellerIds = [...new Set(products.map(p => p.sellerId))];
  const categoryIds = [...new Set(products.map(p => p.categoryId))];
  const sellers = sellerIds.length > 0 ? await db.select().from(usersTable).where(inArray(usersTable.id, sellerIds)) : [];
  const categories = categoryIds.length > 0 ? await db.select().from(categoriesTable).where(inArray(categoriesTable.id, categoryIds)) : [];

  const sellerMap = Object.fromEntries(sellers.map(s => [s.id, s.name]));
  const catMap = Object.fromEntries(categories.map(c => [c.id, c.name]));

  const productIds = products.map(p => p.id);
  const ratings = productIds.length > 0 ? await db
    .select({ productId: reviewsTable.productId, avg: avg(reviewsTable.rating), count: count() })
    .from(reviewsTable)
    .where(inArray(reviewsTable.productId, productIds))
    .groupBy(reviewsTable.productId) : [];
  const ratingMap = Object.fromEntries(ratings.map(r => [r.productId, { avg: parseFloat(String(r.avg ?? 0)), count: Number(r.count) }]));

  res.json(products.map(p => formatProduct(p, sellerMap[p.sellerId], catMap[p.categoryId], ratingMap[p.id]?.avg, ratingMap[p.id]?.count)));
});

router.get("/products", optionalAuth, async (req, res): Promise<void> => {
  const page = parseInt(String(req.query.page ?? "1"), 10);
  const limit = Math.min(parseInt(String(req.query.limit ?? "20"), 10), 50);
  const offset = (page - 1) * limit;

  const categoryId = req.query.categoryId ? parseInt(String(req.query.categoryId), 10) : undefined;
  const search = req.query.search ? String(req.query.search) : undefined;
  const minPrice = req.query.minPrice ? parseFloat(String(req.query.minPrice)) : undefined;
  const maxPrice = req.query.maxPrice ? parseFloat(String(req.query.maxPrice)) : undefined;
  const sort = String(req.query.sort ?? "newest");
  const sellerId = req.query.sellerId ? parseInt(String(req.query.sellerId), 10) : undefined;

  const conditions = [eq(productsTable.status, "active")];
  if (categoryId) conditions.push(eq(productsTable.categoryId, categoryId));
  if (search) conditions.push(ilike(productsTable.name, `%${search}%`));
  if (minPrice !== undefined) conditions.push(gte(productsTable.price, String(minPrice)));
  if (maxPrice !== undefined) conditions.push(lte(productsTable.price, String(maxPrice)));
  if (sellerId) conditions.push(eq(productsTable.sellerId, sellerId));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  let orderBy;
  switch (sort) {
    case "price_asc": orderBy = asc(productsTable.price); break;
    case "price_desc": orderBy = desc(productsTable.price); break;
    case "popular": orderBy = desc(productsTable.isFeatured); break;
    default: orderBy = desc(productsTable.createdAt);
  }

  const [{ count: total }] = await db.select({ count: sql<number>`count(*)` }).from(productsTable).where(whereClause);
  const products = await db.select().from(productsTable).where(whereClause).orderBy(orderBy).limit(limit).offset(offset);

  const sellerIds = [...new Set(products.map(p => p.sellerId))];
  const categoryIds = [...new Set(products.map(p => p.categoryId))];
  const sellers = sellerIds.length > 0 ? await db.select().from(usersTable).where(inArray(usersTable.id, sellerIds)) : [];
  const categories = categoryIds.length > 0 ? await db.select().from(categoriesTable).where(inArray(categoriesTable.id, categoryIds)) : [];
  const sellerMap = Object.fromEntries(sellers.map(s => [s.id, s.name]));
  const catMap = Object.fromEntries(categories.map(c => [c.id, c.name]));

  const productIds = products.map(p => p.id);
  const ratings = productIds.length > 0 ? await db
    .select({ productId: reviewsTable.productId, avg: avg(reviewsTable.rating), count: count() })
    .from(reviewsTable)
    .where(inArray(reviewsTable.productId, productIds))
    .groupBy(reviewsTable.productId) : [];
  const ratingMap = Object.fromEntries(ratings.map(r => [r.productId, { avg: parseFloat(String(r.avg ?? 0)), count: Number(r.count) }]));

  res.json({
    products: products.map(p => formatProduct(p, sellerMap[p.sellerId], catMap[p.categoryId], ratingMap[p.id]?.avg, ratingMap[p.id]?.count)),
    total: Number(total),
    page,
    limit,
    totalPages: Math.ceil(Number(total) / limit),
  });
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, id));
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const [seller] = await db.select().from(usersTable).where(eq(usersTable.id, product.sellerId));
  const [category] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, product.categoryId));
  const [{ avg: avgRating, count: reviewCount }] = await db
    .select({ avg: avg(reviewsTable.rating), count: count() })
    .from(reviewsTable)
    .where(eq(reviewsTable.productId, id));

  const sellerProductCount = await db.select({ count: count() }).from(productsTable).where(eq(productsTable.sellerId, product.sellerId));

  res.json({
    ...formatProduct(product, seller?.name, category?.name, parseFloat(String(avgRating ?? 0)), Number(reviewCount)),
    specifications: product.specifications ?? {},
    variants: [],
    seller: seller ? {
      id: seller.id,
      name: seller.name,
      rating: 4.5,
      totalProducts: Number(sellerProductCount[0]?.count ?? 0),
      totalSales: 0,
    } : undefined,
  });
});

router.post("/products", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  if (user.role !== "seller" && user.role !== "admin") {
    res.status(403).json({ error: "Seller access required" });
    return;
  }

  const { name, description, price, originalPrice, stock, images, categoryId, tags, specifications } = req.body;
  if (!name || !description || !price || stock === undefined || !images || !categoryId) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now();
  const [product] = await db.insert(productsTable).values({
    name, slug, description,
    price: String(price),
    originalPrice: originalPrice ? String(originalPrice) : null,
    stock, images,
    categoryId: parseInt(categoryId, 10),
    sellerId: user.id,
    tags: tags ?? [],
    specifications: specifications ?? null,
    status: "active",
  }).returning();

  const [seller] = await db.select().from(usersTable).where(eq(usersTable.id, product.sellerId));
  const [category] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, product.categoryId));

  res.status(201).json(formatProduct(product, seller?.name, category?.name));
});

router.put("/products/:id", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, id));

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  if (user.role !== "admin" && product.sellerId !== user.id) {
    res.status(403).json({ error: "Not your product" });
    return;
  }

  const updates: any = {};
  const fields = ["name", "description", "stock", "images", "categoryId", "tags", "status"];
  fields.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
  if (req.body.price !== undefined) updates.price = String(req.body.price);
  if (req.body.originalPrice !== undefined) updates.originalPrice = String(req.body.originalPrice);

  const [updated] = await db.update(productsTable).set(updates).where(eq(productsTable.id, id)).returning();
  const [seller] = await db.select().from(usersTable).where(eq(usersTable.id, updated.sellerId));
  const [category] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, updated.categoryId));

  res.json(formatProduct(updated, seller?.name, category?.name));
});

router.delete("/products/:id", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, id));

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  if (user.role !== "admin" && product.sellerId !== user.id) {
    res.status(403).json({ error: "Not your product" });
    return;
  }

  await db.delete(productsTable).where(eq(productsTable.id, id));
  res.json({ success: true, message: "Product deleted" });
});

export default router;
