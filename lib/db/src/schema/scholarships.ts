import { pgTable, text, serial, integer, boolean, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { countriesTable } from "./countries";
import { universitiesTable } from "./universities";
import { categoriesTable } from "./categories";

export const scholarshipsTable = pgTable("scholarships", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  fundingAmount: text("funding_amount"),
  fundingType: text("funding_type").notNull().default("Partially Funded"),
  degreeLevel: text("degree_level").notNull(),
  fieldOfStudy: text("field_of_study"),
  countryId: integer("country_id").references(() => countriesTable.id),
  universityId: integer("university_id").references(() => universitiesTable.id),
  categoryId: integer("category_id").references(() => categoriesTable.id),
  organization: text("organization"),
  applicationDeadline: date("application_deadline", { mode: "string" }).notNull(),
  eligibilityRequirements: text("eligibility_requirements"),
  languageRequirements: text("language_requirements"),
  applicationLink: text("application_link"),
  tags: text("tags").array().notNull().default([]),
  isFeatured: boolean("is_featured").notNull().default(false),
  isFullyFunded: boolean("is_fully_funded").notNull().default(false),
  coverageDetails: text("coverage_details"),
  citizenshipEligibility: text("citizenship_eligibility"),
  viewCount: integer("view_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertScholarshipSchema = createInsertSchema(scholarshipsTable).omit({ id: true, createdAt: true, updatedAt: true, viewCount: true });
export type InsertScholarship = z.infer<typeof insertScholarshipSchema>;
export type Scholarship = typeof scholarshipsTable.$inferSelect;
