import { Router, type IRouter } from "express";
import { db, reviewsTable, usersTable } from "@workspace/db";
import { eq, desc, avg, count, sql } from "drizzle-orm";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.get("/products/:productId/reviews", async (req, res): Promise<void> => {
  const productId = parseInt(Array.isArray(req.params.productId) ? req.params.productId[0] : req.params.productId, 10);
  const page = parseInt(String(req.query.page ?? "1"), 10);
  const limit = 10;
  const offset = (page - 1) * limit;

  const [{ total }] = await db.select({ total: count() }).from(reviewsTable).where(eq(reviewsTable.productId, productId));
  const reviews = await db.select().from(reviewsTable)
    .where(eq(reviewsTable.productId, productId))
    .orderBy(desc(reviewsTable.createdAt))
    .limit(limit).offset(offset);

  const userIds = [...new Set(reviews.map(r => r.userId))];
  const users = userIds.length > 0 ? await db.select().from(usersTable).where(sql`${usersTable.id} = ANY(${sql.raw(`ARRAY[${userIds.join(",")}]`)})`) : [];
  const userMap = Object.fromEntries(users.map(u => [u.id, u]));

  const [{ avg: avgRating }] = await db.select({ avg: avg(reviewsTable.rating) }).from(reviewsTable).where(eq(reviewsTable.productId, productId));

  const breakdown: Record<string, number> = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 };
  const allRatings = await db.select({ rating: reviewsTable.rating }).from(reviewsTable).where(eq(reviewsTable.productId, productId));
  allRatings.forEach(r => { if (r.rating >= 1 && r.rating <= 5) breakdown[String(r.rating)]++; });

  res.json({
    reviews: reviews.map(r => ({
      id: r.id,
      productId: r.productId,
      userId: r.userId,
      userName: userMap[r.userId]?.name ?? "Anonymous",
      userAvatar: userMap[r.userId]?.avatar,
      rating: r.rating,
      title: r.title,
      content: r.content,
      images: r.images ?? [],
      isVerifiedPurchase: r.isVerifiedPurchase,
      createdAt: r.createdAt?.toISOString(),
    })),
    total: Number(total),
    page,
    totalPages: Math.ceil(Number(total) / limit),
    averageRating: parseFloat(String(avgRating ?? 0)),
    ratingBreakdown: breakdown,
  });
});

router.post("/products/:productId/reviews", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const productId = parseInt(Array.isArray(req.params.productId) ? req.params.productId[0] : req.params.productId, 10);
  const { rating, title, content, images } = req.body;

  if (!rating || !content) {
    res.status(400).json({ error: "rating and content required" });
    return;
  }

  const [review] = await db.insert(reviewsTable).values({
    productId,
    userId: user.id,
    rating: parseInt(rating, 10),
    title,
    content,
    images: images ?? [],
    isVerifiedPurchase: false,
  }).returning();

  res.status(201).json({
    id: review.id,
    productId: review.productId,
    userId: review.userId,
    userName: user.name,
    userAvatar: user.avatar,
    rating: review.rating,
    title: review.title,
    content: review.content,
    images: review.images ?? [],
    isVerifiedPurchase: review.isVerifiedPurchase,
    createdAt: review.createdAt?.toISOString(),
  });
});

export default router;
