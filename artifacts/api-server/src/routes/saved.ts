import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, savedScholarshipsTable, scholarshipsTable, countriesTable, universitiesTable, categoriesTable } from "@workspace/db";
import { ListSavedScholarshipsQueryParams, SaveScholarshipBody, RemoveSavedParams } from "@workspace/api-zod";

const router: IRouter = Router();

async function enrichScholarship(s: typeof scholarshipsTable.$inferSelect) {
  const [country] = s.countryId ? await db.select().from(countriesTable).where(eq(countriesTable.id, s.countryId)) : [null];
  const [university] = s.universityId ? await db.select().from(universitiesTable).where(eq(universitiesTable.id, s.universityId)) : [null];
  const [category] = s.categoryId ? await db.select().from(categoriesTable).where(eq(categoriesTable.id, s.categoryId)) : [null];
  return { ...s, country: country ?? null, university: university ?? null, category: category ?? null };
}

router.get("/saved", async (req, res): Promise<void> => {
  const parsed = ListSavedScholarshipsQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { userId } = parsed.data;
  const rows = await db.select().from(savedScholarshipsTable).where(eq(savedScholarshipsTable.userId, userId));
  const enriched = await Promise.all(rows.map(async (r) => {
    const [scholarship] = await db.select().from(scholarshipsTable).where(eq(scholarshipsTable.id, r.scholarshipId));
    const enrichedScholarship = scholarship ? await enrichScholarship(scholarship) : null;
    return { ...r, scholarship: enrichedScholarship };
  }));
  res.json(enriched);
});

router.post("/saved", async (req, res): Promise<void> => {
  const parsed = SaveScholarshipBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db.insert(savedScholarshipsTable).values(parsed.data).returning();
  const [scholarship] = await db.select().from(scholarshipsTable).where(eq(scholarshipsTable.id, row.scholarshipId));
  const enrichedScholarship = scholarship ? await enrichScholarship(scholarship) : null;
  res.status(201).json({ ...row, scholarship: enrichedScholarship });
});

router.delete("/saved/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = RemoveSavedParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [row] = await db.delete(savedScholarshipsTable).where(eq(savedScholarshipsTable.id, params.data.id)).returning();
  if (!row) { res.status(404).json({ error: "Saved scholarship not found" }); return; }
  res.sendStatus(204);
});

export default router;
