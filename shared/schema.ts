import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export interface CSVUpload {
  id: string;
  filename: string;
  data: any[];
  uploadedAt: Date;
}

export interface QueryRequest {
  query: string;
  csvId?: string;
}

export interface QueryResponse {
  id: string;
  query: string;
  response: string;
  timestamp: Date;
}

export interface DashboardMetric {
  id: string;
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  color: 'blue' | 'purple' | 'emerald';
}

export const insertQuerySchema = z.object({
  query: z.string().min(1, "Query cannot be empty"),
  csvId: z.string().optional(),
});

export type InsertQuery = z.infer<typeof insertQuerySchema>;
