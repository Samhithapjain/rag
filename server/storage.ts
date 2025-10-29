import { type User, type InsertUser, type CSVUpload, type QueryResponse } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // CSV Upload methods
  saveCSVUpload(filename: string, data: any[]): Promise<CSVUpload>;
  getCSVUpload(id: string): Promise<CSVUpload | undefined>;
  getAllCSVUploads(): Promise<CSVUpload[]>;
  
  // Query methods
  saveQuery(query: string, response: string): Promise<QueryResponse>;
  getQuery(id: string): Promise<QueryResponse | undefined>;
  getAllQueries(): Promise<QueryResponse[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private csvUploads: Map<string, CSVUpload>;
  private queries: Map<string, QueryResponse>;

  constructor() {
    this.users = new Map();
    this.csvUploads = new Map();
    this.queries = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async saveCSVUpload(filename: string, data: any[]): Promise<CSVUpload> {
    const id = randomUUID();
    const upload: CSVUpload = {
      id,
      filename,
      data,
      uploadedAt: new Date(),
    };
    this.csvUploads.set(id, upload);
    return upload;
  }

  async getCSVUpload(id: string): Promise<CSVUpload | undefined> {
    return this.csvUploads.get(id);
  }

  async getAllCSVUploads(): Promise<CSVUpload[]> {
    return Array.from(this.csvUploads.values()).sort(
      (a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime()
    );
  }

  async saveQuery(query: string, response: string): Promise<QueryResponse> {
    const id = randomUUID();
    const queryResponse: QueryResponse = {
      id,
      query,
      response,
      timestamp: new Date(),
    };
    this.queries.set(id, queryResponse);
    return queryResponse;
  }

  async getQuery(id: string): Promise<QueryResponse | undefined> {
    return this.queries.get(id);
  }

  async getAllQueries(): Promise<QueryResponse[]> {
    return Array.from(this.queries.values()).sort(
      (a, b) => b.timestamp.getTime() - a.timestamp.getTime()
    );
  }
}

export const storage = new MemStorage();
