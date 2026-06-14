import { Router, type IRouter } from "express";
import { eq, ilike, and } from "drizzle-orm";
import { db, universitiesTable, countriesTable } from "@workspace/db";
import { CreateUniversityBody, ListUniversitiesQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/universities", async (req, res): Promise<void> => {
  const parsed = ListUniversitiesQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { countryId, search } = parsed.data;

  const conditions = [];
  if (countryId) conditions.push(eq(universitiesTable.countryId, countryId));
  if (search) conditions.push(ilike(universitiesTable.name, `%${search}%`));

  const rows = await db.select().from(universitiesTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .limit(50);

  const enriched = await Promise.all(rows.map(async (u) => {
    const [country] = u.countryId
      ? await db.select().from(countriesTable).where(eq(countriesTable.id, u.countryId))
      : [null];
    return { ...u, country: country ?? null };
  }));

  res.json(enriched);
});

router.post("/universities", async (req, res): Promise<void> => {
  const parsed = CreateUniversityBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db.insert(universitiesTable).values(parsed.data).returning();
  res.status(201).json(row);
});

export default router;
