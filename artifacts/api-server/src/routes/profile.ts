import { Router, type IRouter } from "express";
import { eq, or } from "drizzle-orm";
import { db, studentProfilesTable, scholarshipsTable, countriesTable, universitiesTable, categoriesTable } from "@workspace/db";
import { GetProfileParams, UpdateProfileParams, UpdateProfileBody, GetRecommendationsParams } from "@workspace/api-zod";

const router: IRouter = Router();

async function enrichScholarship(s: typeof scholarshipsTable.$inferSelect) {
  const [country] = s.countryId ? await db.select().from(countriesTable).where(eq(countriesTable.id, s.countryId)) : [null];
  const [university] = s.universityId ? await db.select().from(universitiesTable).where(eq(universitiesTable.id, s.universityId)) : [null];
  const [category] = s.categoryId ? await db.select().from(categoriesTable).where(eq(categoriesTable.id, s.categoryId)) : [null];
  return { ...s, country: country ?? null, university: university ?? null, category: category ?? null };
}

function computeCompletionScore(profile: typeof studentProfilesTable.$inferSelect): number {
  let score = 0;
  if (profile.firstName) score += 10;
  if (profile.lastName) score += 10;
  if (profile.email) score += 10;
  if (profile.nationality) score += 10;
  if (profile.currentCountry) score += 10;
  if (profile.degreeLevel) score += 15;
  if (profile.fieldOfStudy) score += 10;
  if (profile.gpa) score += 10;
  if (profile.preferredCountries?.length > 0) score += 10;
  if (profile.bio) score += 5;
  return Math.min(score, 100);
}

router.get("/profile/:userId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId;
  const params = GetProfileParams.safeParse({ userId: raw });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  let [profile] = await db.select().from(studentProfilesTable).where(eq(studentProfilesTable.userId, params.data.userId));

  if (!profile) {
    const [created] = await db.insert(studentProfilesTable).values({ userId: params.data.userId, completionScore: 0 }).returning();
    profile = created;
  }

  const completionScore = computeCompletionScore(profile);
  res.json({ ...profile, completionScore, gpa: profile.gpa !== null ? parseFloat(String(profile.gpa)) : null });
});

router.patch("/profile/:userId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId;
  const params = UpdateProfileParams.safeParse({ userId: raw });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = UpdateProfileBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  let [existing] = await db.select().from(studentProfilesTable).where(eq(studentProfilesTable.userId, params.data.userId));
  let profile: typeof studentProfilesTable.$inferSelect;

  const { gpa: gpaNum, ...restData } = parsed.data;
  const dbData: Record<string, unknown> = { ...restData };
  if (gpaNum !== undefined) dbData.gpa = String(gpaNum);

  if (!existing) {
    const [created] = await db.insert(studentProfilesTable).values({ userId: params.data.userId, ...dbData, completionScore: 0 } as Parameters<typeof db.insert>[0] extends never ? never : any).returning();
    profile = created;
  } else {
    const [updated] = await db.update(studentProfilesTable).set(dbData).where(eq(studentProfilesTable.userId, params.data.userId)).returning();
    profile = updated;
  }

  const completionScore = computeCompletionScore(profile);
  await db.update(studentProfilesTable).set({ completionScore }).where(eq(studentProfilesTable.userId, params.data.userId));
  res.json({ ...profile, completionScore, gpa: profile.gpa !== null ? parseFloat(String(profile.gpa)) : null });
});

router.get("/profile/:userId/recommendations", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId;
  const params = GetRecommendationsParams.safeParse({ userId: raw });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [profile] = await db.select().from(studentProfilesTable).where(eq(studentProfilesTable.userId, params.data.userId));

  let rows: typeof scholarshipsTable.$inferSelect[];
  if (profile?.degreeLevel) {
    rows = await db.select().from(scholarshipsTable)
      .where(eq(scholarshipsTable.degreeLevel, profile.degreeLevel))
      .limit(8);
  } else {
    rows = await db.select().from(scholarshipsTable)
      .where(eq(scholarshipsTable.isFeatured, true))
      .limit(8);
  }

  const enriched = await Promise.all(rows.map(enrichScholarship));
  res.json(enriched);
});

export default router;
