import { Router, type IRouter } from "express";
import { eq, ilike, and, gte, lte, sql, desc, asc } from "drizzle-orm";
import { db, scholarshipsTable, countriesTable, universitiesTable, categoriesTable } from "@workspace/db";
import {
  ListScholarshipsQueryParams,
  CreateScholarshipBody,
  GetScholarshipParams,
  UpdateScholarshipParams,
  UpdateScholarshipBody,
  DeleteScholarshipParams,
  GetSimilarScholarshipsParams,
  GetLatestScholarshipsQueryParams,
  GetDeadlineSoonScholarshipsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function enrichScholarship(s: typeof scholarshipsTable.$inferSelect) {
  const [country] = s.countryId
    ? await db.select().from(countriesTable).where(eq(countriesTable.id, s.countryId))
    : [null];
  const [university] = s.universityId
    ? await db.select().from(universitiesTable).where(eq(universitiesTable.id, s.universityId))
    : [null];
  const [category] = s.categoryId
    ? await db.select().from(categoriesTable).where(eq(categoriesTable.id, s.categoryId))
    : [null];
  return { ...s, country: country ?? null, university: university ?? null, category: category ?? null };
}

router.get("/scholarships", async (req, res): Promise<void> => {
  const parsed = ListScholarshipsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { page = 1, limit = 20, search, countryId, degreeLevel, fundingType, categoryId, featured, deadline } = parsed.data;
  const offset = (page - 1) * limit;

  const conditions = [];
  if (search) conditions.push(ilike(scholarshipsTable.title, `%${search}%`));
  if (countryId) conditions.push(eq(scholarshipsTable.countryId, countryId));
  if (degreeLevel) conditions.push(eq(scholarshipsTable.degreeLevel, degreeLevel));
  if (fundingType) conditions.push(eq(scholarshipsTable.fundingType, fundingType));
  if (categoryId) conditions.push(eq(scholarshipsTable.categoryId, categoryId));
  if (featured !== undefined) conditions.push(eq(scholarshipsTable.isFeatured, featured));
  if (deadline) conditions.push(lte(scholarshipsTable.applicationDeadline, deadline));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [rows, countResult] = await Promise.all([
    db.select().from(scholarshipsTable)
      .where(where)
      .orderBy(desc(scholarshipsTable.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(scholarshipsTable).where(where),
  ]);

  const total = countResult[0]?.count ?? 0;
  const enriched = await Promise.all(rows.map(enrichScholarship));

  res.json({
    data: enriched,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });
});

router.post("/scholarships", async (req, res): Promise<void> => {
  const parsed = CreateScholarshipBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [scholarship] = await db.insert(scholarshipsTable).values(parsed.data).returning();
  const enriched = await enrichScholarship(scholarship);
  res.status(201).json(enriched);
});

router.get("/scholarships/featured", async (_req, res): Promise<void> => {
  const rows = await db.select().from(scholarshipsTable)
    .where(eq(scholarshipsTable.isFeatured, true))
    .orderBy(desc(scholarshipsTable.createdAt))
    .limit(6);
  const enriched = await Promise.all(rows.map(enrichScholarship));
  res.json(enriched);
});

router.get("/scholarships/latest", async (req, res): Promise<void> => {
  const parsed = GetLatestScholarshipsQueryParams.safeParse(req.query);
  const limit = parsed.success ? (parsed.data.limit ?? 8) : 8;
  const rows = await db.select().from(scholarshipsTable)
    .orderBy(desc(scholarshipsTable.createdAt))
    .limit(limit);
  const enriched = await Promise.all(rows.map(enrichScholarship));
  res.json(enriched);
});

router.get("/scholarships/deadline-soon", async (req, res): Promise<void> => {
  const parsed = GetDeadlineSoonScholarshipsQueryParams.safeParse(req.query);
  const days = parsed.success ? (parsed.data.days ?? 30) : 30;
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);
  const futureDateStr = futureDate.toISOString().split("T")[0];
  const todayStr = new Date().toISOString().split("T")[0];

  const rows = await db.select().from(scholarshipsTable)
    .where(and(
      gte(scholarshipsTable.applicationDeadline, todayStr),
      lte(scholarshipsTable.applicationDeadline, futureDateStr),
    ))
    .orderBy(asc(scholarshipsTable.applicationDeadline))
    .limit(10);
  const enriched = await Promise.all(rows.map(enrichScholarship));
  res.json(enriched);
});

router.get("/scholarships/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetScholarshipParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [row] = await db.select().from(scholarshipsTable).where(eq(scholarshipsTable.id, params.data.id));
  if (!row) { res.status(404).json({ error: "Scholarship not found" }); return; }

  await db.update(scholarshipsTable).set({ viewCount: sql`${scholarshipsTable.viewCount} + 1` }).where(eq(scholarshipsTable.id, row.id));
  const enriched = await enrichScholarship(row);
  res.json(enriched);
});

router.patch("/scholarships/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateScholarshipParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const parsed = UpdateScholarshipBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [row] = await db.update(scholarshipsTable).set(parsed.data).where(eq(scholarshipsTable.id, params.data.id)).returning();
  if (!row) { res.status(404).json({ error: "Scholarship not found" }); return; }
  const enriched = await enrichScholarship(row);
  res.json(enriched);
});

router.delete("/scholarships/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteScholarshipParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [row] = await db.delete(scholarshipsTable).where(eq(scholarshipsTable.id, params.data.id)).returning();
  if (!row) { res.status(404).json({ error: "Scholarship not found" }); return; }
  res.sendStatus(204);
});

router.get("/scholarships/:id/similar", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetSimilarScholarshipsParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [source] = await db.select().from(scholarshipsTable).where(eq(scholarshipsTable.id, params.data.id));
  if (!source) { res.json([]); return; }

  const conditions = [];
  if (source.categoryId) conditions.push(eq(scholarshipsTable.categoryId, source.categoryId));
  if (source.degreeLevel) conditions.push(eq(scholarshipsTable.degreeLevel, source.degreeLevel));

  const rows = await db.select().from(scholarshipsTable)
    .where(and(
      ...(conditions.length > 0 ? conditions : [sql`1=1`]),
      sql`${scholarshipsTable.id} != ${source.id}`,
    ))
    .limit(4);
  const enriched = await Promise.all(rows.map(enrichScholarship));
  res.json(enriched);
});

export default router;
