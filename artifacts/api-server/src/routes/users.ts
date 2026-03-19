import { Router, type IRouter } from "express";
import { db, usersTable, addressesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.get("/users/profile", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  res.json({
    id: user.id, name: user.name, email: user.email,
    phone: user.phone, role: user.role, avatar: user.avatar,
    isActive: user.isActive, createdAt: user.createdAt?.toISOString(),
  });
});

router.put("/users/profile", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const { name, phone, avatar } = req.body;
  const updates: any = {};
  if (name) updates.name = name;
  if (phone !== undefined) updates.phone = phone;
  if (avatar !== undefined) updates.avatar = avatar;

  const [updated] = await db.update(usersTable).set(updates).where(eq(usersTable.id, user.id)).returning();
  res.json({
    id: updated.id, name: updated.name, email: updated.email,
    phone: updated.phone, role: updated.role, avatar: updated.avatar,
    isActive: updated.isActive, createdAt: updated.createdAt?.toISOString(),
  });
});

router.get("/users/addresses", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const addresses = await db.select().from(addressesTable).where(eq(addressesTable.userId, user.id));
  res.json(addresses.map(a => ({
    id: a.id, userId: a.userId, name: a.name, phone: a.phone,
    line1: a.line1, line2: a.line2, city: a.city, state: a.state,
    pincode: a.pincode, isDefault: a.isDefault,
  })));
});

router.post("/users/addresses", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const { name, phone, line1, line2, city, state, pincode, isDefault } = req.body;

  if (!name || !phone || !line1 || !city || !state || !pincode) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  if (isDefault) {
    await db.update(addressesTable).set({ isDefault: false }).where(eq(addressesTable.userId, user.id));
  }

  const [address] = await db.insert(addressesTable).values({
    userId: user.id, name, phone, line1, line2, city, state, pincode, isDefault: isDefault ?? false,
  }).returning();

  res.status(201).json({
    id: address.id, userId: address.userId, name: address.name, phone: address.phone,
    line1: address.line1, line2: address.line2, city: address.city, state: address.state,
    pincode: address.pincode, isDefault: address.isDefault,
  });
});

router.delete("/users/addresses/:id", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [address] = await db.select().from(addressesTable).where(and(eq(addressesTable.id, id), eq(addressesTable.userId, user.id)));
  if (!address) {
    res.status(404).json({ error: "Address not found" });
    return;
  }
  await db.delete(addressesTable).where(eq(addressesTable.id, id));
  res.json({ success: true, message: "Address deleted" });
});

export default router;
