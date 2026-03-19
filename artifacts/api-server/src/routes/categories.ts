import { Router, type IRouter } from "express";
import { db, categoriesTable, productsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.get("/categories", async (_req, res): Promise<void> => {
  const cats = await db.select().from(categoriesTable).orderBy(categoriesTable.name);
  const productCounts = await db
    .select({ categoryId: productsTable.categoryId, count: count() })
    .from(productsTable)
    .where(eq(productsTable.status, "active"))
    .groupBy(productsTable.categoryId);
  const countMap = Object.fromEntries(productCounts.map(r => [r.categoryId, Number(r.count)]));

  res.json(cats.map(c => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    imageUrl: c.imageUrl,
    parentId: c.parentId,
    productCount: countMap[c.id] ?? 0,
  })));
});

router.get("/categories/:id", async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, id));
  if (!cat) {
    res.status(404).json({ error: "Category not found" });
    return;
  }
  res.json({ id: cat.id, name: cat.name, slug: cat.slug, description: cat.description, imageUrl: cat.imageUrl, parentId: cat.parentId });
});

router.post("/categories", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  if (user.role !== "admin") {
    res.status(403).json({ error: "Admin only" });
    return;
  }
  const { name, slug, description, imageUrl, parentId } = req.body;
  if (!name || !slug) {
    res.status(400).json({ error: "name and slug required" });
    return;
  }
  const [cat] = await db.insert(categoriesTable).values({ name, slug, description, imageUrl, parentId }).returning();
  res.status(201).json({ id: cat.id, name: cat.name, slug: cat.slug, description: cat.description, imageUrl: cat.imageUrl, parentId: cat.parentId });
});

export default router;
