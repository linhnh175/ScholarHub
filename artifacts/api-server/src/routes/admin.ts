import { Router, type IRouter } from "express";
import { sql } from "drizzle-orm";
import { db, studentProfilesTable } from "@workspace/db";
import { ListAdminUsersQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/admin/users", async (req, res): Promise<void> => {
  const parsed = ListAdminUsersQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { page = 1, limit = 20 } = parsed.data;
  const offset = (page - 1) * limit;

  const [rows, countResult] = await Promise.all([
    db.select().from(studentProfilesTable).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(studentProfilesTable),
  ]);

  const total = countResult[0]?.count ?? 0;
  const data = rows.map((p) => ({
    id: p.id,
    userId: p.userId,
    email: p.email,
    firstName: p.firstName,
    lastName: p.lastName,
    role: p.role,
    createdAt: p.createdAt,
  }));

  res.json({ data, total, page, limit, totalPages: Math.ceil(total / limit) });
});

export default router;
