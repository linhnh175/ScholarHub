import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, submissionsTable } from "@workspace/db";
import { ListSubmissionsQueryParams, SubmitOpportunityBody, ReviewSubmissionParams, ReviewSubmissionBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/submissions", async (req, res): Promise<void> => {
  const parsed = ListSubmissionsQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { status } = parsed.data;
  const rows = status
    ? await db.select().from(submissionsTable).where(eq(submissionsTable.status, status))
    : await db.select().from(submissionsTable);
  res.json(rows);
});

router.post("/submissions", async (req, res): Promise<void> => {
  const parsed = SubmitOpportunityBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db.insert(submissionsTable).values({ ...parsed.data, status: "pending" }).returning();
  res.status(201).json(row);
});

router.patch("/submissions/:id/review", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = ReviewSubmissionParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = ReviewSubmissionBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db.update(submissionsTable).set(parsed.data).where(eq(submissionsTable.id, params.data.id)).returning();
  if (!row) { res.status(404).json({ error: "Submission not found" }); return; }
  res.json(row);
});

export default router;
