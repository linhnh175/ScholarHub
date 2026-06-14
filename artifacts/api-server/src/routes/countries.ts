import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, countriesTable, scholarshipsTable } from "@workspace/db";
import { CreateCountryBody, GetCountryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/countries", async (_req, res): Promise<void> => {
  const rows = await db.select({
    id: countriesTable.id,
    name: countriesTable.name,
    code: countriesTable.code,
    flagEmoji: countriesTable.flagEmoji,
    continent: countriesTable.continent,
    description: countriesTable.description,
    scholarshipCount: sql<number>`count(${scholarshipsTable.id})::int`,
  })
    .from(countriesTable)
    .leftJoin(scholarshipsTable, eq(scholarshipsTable.countryId, countriesTable.id))
    .groupBy(countriesTable.id);
  res.json(rows);
});

router.post("/countries", async (req, res): Promise<void> => {
  const parsed = CreateCountryBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db.insert(countriesTable).values(parsed.data).returning();
  res.status(201).json(row);
});

router.get("/countries/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetCountryParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [row] = await db.select().from(countriesTable).where(eq(countriesTable.id, params.data.id));
  if (!row) { res.status(404).json({ error: "Country not found" }); return; }
  res.json(row);
});

export default router;
