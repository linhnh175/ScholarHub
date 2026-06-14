import { pgTable, text, serial, numeric, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const studentProfilesTable = pgTable("student_profiles", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  email: text("email"),
  nationality: text("nationality"),
  currentCountry: text("current_country"),
  degreeLevel: text("degree_level"),
  fieldOfStudy: text("field_of_study"),
  gpa: numeric("gpa", { precision: 4, scale: 2 }),
  languageScores: text("language_scores"),
  preferredCountries: text("preferred_countries").array().notNull().default([]),
  preferredFields: text("preferred_fields").array().notNull().default([]),
  bio: text("bio"),
  completionScore: integer("completion_score").notNull().default(0),
  role: text("role").notNull().default("student"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertStudentProfileSchema = createInsertSchema(studentProfilesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertStudentProfile = z.infer<typeof insertStudentProfileSchema>;
export type StudentProfile = typeof studentProfilesTable.$inferSelect;
