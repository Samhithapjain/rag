import { eq, desc } from "drizzle-orm";
import { db } from "./db";
import { 
  type User, 
  type InsertUser, 
  type CSVUpload, 
  type InsertCSVUpload,
  type QueryHistory,
  type InsertQueryHistory,
  users,
  csvUploads,
  queryHistory
} from "@shared/schema";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // CSV Upload methods
  saveCSVUpload(filename: string, data: any[]): Promise<CSVUpload>;
  getCSVUpload(id: string): Promise<CSVUpload | undefined>;
  getAllCSVUploads(): Promise<CSVUpload[]>;
  
  // Query methods
  saveQuery(query: string, response: string, csvId?: string): Promise<QueryHistory>;
  getQuery(id: string): Promise<QueryHistory | undefined>;
  getAllQueries(): Promise<QueryHistory[]>;
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async saveCSVUpload(filename: string, data: any[]): Promise<CSVUpload> {
    const uploadData: InsertCSVUpload = {
      filename,
      data: data as any,
      rowCount: data.length,
    };
    const result = await db.insert(csvUploads).values(uploadData).returning();
    return result[0];
  }

  async getCSVUpload(id: string): Promise<CSVUpload | undefined> {
    const result = await db.select().from(csvUploads).where(eq(csvUploads.id, id)).limit(1);
    return result[0];
  }

  async getAllCSVUploads(): Promise<CSVUpload[]> {
    return await db.select().from(csvUploads).orderBy(desc(csvUploads.uploadedAt));
  }

  async saveQuery(query: string, response: string, csvId?: string): Promise<QueryHistory> {
    const queryData: InsertQueryHistory = {
      query,
      response,
      csvId: csvId || null,
    };
    const result = await db.insert(queryHistory).values(queryData).returning();
    return result[0];
  }

  async getQuery(id: string): Promise<QueryHistory | undefined> {
    const result = await db.select().from(queryHistory).where(eq(queryHistory.id, id)).limit(1);
    return result[0];
  }

  async getAllQueries(): Promise<QueryHistory[]> {
    return await db.select().from(queryHistory).orderBy(desc(queryHistory.timestamp));
  }
}

export const storage = new DbStorage();
