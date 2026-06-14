import { Router, type IRouter } from "express";
import { sql, desc, eq } from "drizzle-orm";
import {
  db,
  scholarshipsTable,
  countriesTable,
  universitiesTable,
  studentProfilesTable,
  applicationsTable,
  blogPostsTable,
  newsletterSubscribersTable,
  savedScholarshipsTable,
  submissionsTable,
} from "@workspace/db";
import { GetTopDestinationsQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stats/platform", async (_req, res): Promise<void> => {
  const [
    scholarshipCount,
    countryCount,
    universityCount,
    studentCount,
    applicationCount,
    fullyFundedCount,
    activeDeadlines,
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(scholarshipsTable),
    db.select({ count: sql<number>`count(*)::int` }).from(countriesTable),
    db.select({ count: sql<number>`count(*)::int` }).from(universitiesTable),
    db.select({ count: sql<number>`count(*)::int` }).from(studentProfilesTable),
    db.select({ count: sql<number>`count(*)::int` }).from(applicationsTable),
    db.select({ count: sql<number>`count(*)::int` }).from(scholarshipsTable).where(eq(scholarshipsTable.isFullyFunded, true)),
    db.select({ count: sql<number>`count(*)::int` }).from(scholarshipsTable).where(
      sql`${scholarshipsTable.applicationDeadline} >= CURRENT_DATE`
    ),
  ]);

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const [newThisMonth] = await db.select({ count: sql<number>`count(*)::int` })
    .from(scholarshipsTable)
    .where(sql`${scholarshipsTable.createdAt} >= ${thirtyDaysAgo.toISOString()}`);

  res.json({
    totalScholarships: scholarshipCount[0]?.count ?? 0,
    totalCountries: countryCount[0]?.count ?? 0,
    totalUniversities: universityCount[0]?.count ?? 0,
    totalStudents: studentCount[0]?.count ?? 0,
    totalApplications: applicationCount[0]?.count ?? 0,
    fullyFundedCount: fullyFundedCount[0]?.count ?? 0,
    newThisMonth: newThisMonth?.count ?? 0,
    activeDeadlines: activeDeadlines[0]?.count ?? 0,
  });
});

router.get("/stats/admin", async (_req, res): Promise<void> => {
  const [users, scholarships, applications, blogPosts, pendingSubmissions, subscribers, saved] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(studentProfilesTable),
    db.select({ count: sql<number>`count(*)::int` }).from(scholarshipsTable),
    db.select({ count: sql<number>`count(*)::int` }).from(applicationsTable),
    db.select({ count: sql<number>`count(*)::int` }).from(blogPostsTable),
    db.select({ count: sql<number>`count(*)::int` }).from(submissionsTable).where(eq(submissionsTable.status, "pending")),
    db.select({ count: sql<number>`count(*)::int` }).from(newsletterSubscribersTable),
    db.select({ count: sql<number>`count(*)::int` }).from(savedScholarshipsTable),
  ]);

  const fundingTypes = await db.select({
    label: scholarshipsTable.fundingType,
    count: sql<number>`count(*)::int`,
  }).from(scholarshipsTable).groupBy(scholarshipsTable.fundingType);

  const degreeLevels = await db.select({
    label: scholarshipsTable.degreeLevel,
    count: sql<number>`count(*)::int`,
  }).from(scholarshipsTable).groupBy(scholarshipsTable.degreeLevel);

  const appStatuses = await db.select({
    label: applicationsTable.status,
    count: sql<number>`count(*)::int`,
  }).from(applicationsTable).groupBy(applicationsTable.status);

  res.json({
    totalUsers: users[0]?.count ?? 0,
    totalScholarships: scholarships[0]?.count ?? 0,
    totalApplications: applications[0]?.count ?? 0,
    totalBlogPosts: blogPosts[0]?.count ?? 0,
    pendingSubmissions: pendingSubmissions[0]?.count ?? 0,
    newsletterSubscribers: subscribers[0]?.count ?? 0,
    savedScholarships: saved[0]?.count ?? 0,
    scholarshipsByFundingType: fundingTypes,
    scholarshipsByDegreeLevel: degreeLevels,
    applicationsByStatus: appStatuses,
  });
});

router.get("/stats/destinations", async (req, res): Promise<void> => {
  const parsed = GetTopDestinationsQueryParams.safeParse(req.query);
  const limit = parsed.success ? (parsed.data.limit ?? 6) : 6;

  const rows = await db.select({
    id: countriesTable.id,
    name: countriesTable.name,
    code: countriesTable.code,
    flagEmoji: countriesTable.flagEmoji,
    scholarshipCount: sql<number>`count(${scholarshipsTable.id})::int`,
  })
    .from(countriesTable)
    .leftJoin(scholarshipsTable, eq(scholarshipsTable.countryId, countriesTable.id))
    .groupBy(countriesTable.id)
    .orderBy(desc(sql`count(${scholarshipsTable.id})`))
    .limit(limit);

  res.json(rows);
});

export default router;
