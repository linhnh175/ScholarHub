import { pgTable, text, serial, integer, timestamp, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { scholarshipsTable } from "./scholarships";

export const savedScholarshipsTable = pgTable("saved_scholarships", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  scholarshipId: integer("scholarship_id").notNull().references(() => scholarshipsTable.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [unique().on(t.userId, t.scholarshipId)]);

export const insertSavedScholarshipSchema = createInsertSchema(savedScholarshipsTable).omit({ id: true, createdAt: true });
export type InsertSavedScholarship = z.infer<typeof insertSavedScholarshipSchema>;
export type SavedScholarship = typeof savedScholarshipsTable.$inferSelect;
