import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import Papa from "papaparse";
import { storage } from "./storage";
import { querySupplyChainData } from "./openai";
import { insertQuerySchema } from "@shared/schema";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // CSV Upload endpoint
  app.post("/api/upload-csv", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const csvContent = req.file.buffer.toString('utf-8');
      
      // Parse CSV using Papa Parse
      const parseResult = Papa.parse(csvContent, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: true,
      });

      if (parseResult.errors.length > 0) {
        console.error("CSV parsing errors:", parseResult.errors);
        return res.status(400).json({ 
          error: "Failed to parse CSV file",
          details: parseResult.errors 
        });
      }

      // Save to storage
      const upload = await storage.saveCSVUpload(
        req.file.originalname,
        parseResult.data
      );

      res.json({
        id: upload.id,
        filename: upload.filename,
        rowCount: parseResult.data.length,
        uploadedAt: upload.uploadedAt,
      });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ error: "Failed to upload file" });
    }
  });

  // Get all CSV uploads
  app.get("/api/csv-uploads", async (req, res) => {
    try {
      const uploads = await storage.getAllCSVUploads();
      res.json(uploads.map(u => ({
        id: u.id,
        filename: u.filename,
        rowCount: u.rowCount,
        uploadedAt: u.uploadedAt,
      })));
    } catch (error) {
      console.error("Get uploads error:", error);
      res.status(500).json({ error: "Failed to retrieve uploads" });
    }
  });

  // AI Query endpoint
  app.post("/api/query", async (req, res) => {
    try {
      // Validate request body
      const validation = insertQuerySchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          error: "Invalid query data",
          details: validation.error.errors 
        });
      }

      const { query, csvId } = validation.data;

      // Get CSV data if ID provided
      let csvData: any[] | undefined;
      if (csvId) {
        const upload = await storage.getCSVUpload(csvId);
        csvData = upload?.data as any[];
      } else {
        // Use most recent upload if no specific ID
        const uploads = await storage.getAllCSVUploads();
        csvData = uploads[0]?.data as any[];
      }

      // Query OpenAI
      const aiResponse = await querySupplyChainData(query, csvData);

      // Save query and response  
      const savedQuery = await storage.saveQuery(query, aiResponse, csvId);

      res.json({
        id: savedQuery.id,
        query: savedQuery.query,
        response: savedQuery.response,
        timestamp: savedQuery.timestamp,
      });
    } catch (error) {
      console.error("Query error:", error);
      res.status(500).json({ error: "Failed to process query" });
    }
  });

  // Get all queries
  app.get("/api/queries", async (req, res) => {
    try {
      const queries = await storage.getAllQueries();
      res.json(queries);
    } catch (error) {
      console.error("Get queries error:", error);
      res.status(500).json({ error: "Failed to retrieve queries" });
    }
  });

  // Get dashboard metrics
  app.get("/api/dashboard-metrics", async (req, res) => {
    try {
      const uploads = await storage.getAllCSVUploads();
      
      if (!uploads.length) {
        // Return default metrics if no data uploaded
        return res.json({
          inventory: {
            value: "0",
            unit: "items",
            change: "+0%",
            trend: "neutral",
            details: [
              { label: "No data uploaded", value: "—" }
            ]
          },
          suppliers: {
            value: "0",
            unit: "suppliers",
            change: "+0%",
            trend: "neutral",
            details: [
              { label: "No data uploaded", value: "—" }
            ]
          },
          logistics: {
            value: "0",
            unit: "routes",
            change: "+0%",
            trend: "neutral",
            details: [
              { label: "No data uploaded", value: "—" }
            ]
          }
        });
      }

      // Use most recent upload for analysis
      const latestUpload = uploads[0];
      const data = latestUpload.data as any[];

      // Analyze CSV data to generate metrics
      const columns = data.length > 0 ? Object.keys(data[0]) : [];
      
      // Try to detect column types by common names
      const hasProduct = columns.some(c => c.toLowerCase().includes('product') || c.toLowerCase().includes('item'));
      const hasSupplier = columns.some(c => c.toLowerCase().includes('supplier') || c.toLowerCase().includes('vendor'));
      const hasQuantity = columns.some(c => c.toLowerCase().includes('quantity') || c.toLowerCase().includes('stock'));
      const hasStatus = columns.some(c => c.toLowerCase().includes('status'));
      const hasRoute = columns.some(c => c.toLowerCase().includes('route') || c.toLowerCase().includes('delivery'));

      // Calculate inventory metrics
      let inventoryValue = data.length.toString();
      let inventoryDetails = [
        { label: "Total Items", value: data.length.toString() }
      ];
      
      if (hasQuantity) {
        const quantityCol = columns.find(c => c.toLowerCase().includes('quantity') || c.toLowerCase().includes('stock'));
        if (quantityCol) {
          const totalQty = data.reduce((sum, row) => sum + (parseInt(row[quantityCol]) || 0), 0);
          inventoryValue = totalQty.toLocaleString();
        }
      }

      if (hasStatus) {
        const statusCol = columns.find(c => c.toLowerCase().includes('status'));
        if (statusCol) {
          const inStock = data.filter(row => {
            const status = row[statusCol]?.toLowerCase();
            return status && status.includes('in stock') && !status.includes('out');
          }).length;
          const lowStock = data.filter(row => {
            const status = row[statusCol]?.toLowerCase();
            return status && status.includes('low');
          }).length;
          const outStock = data.filter(row => {
            const status = row[statusCol]?.toLowerCase();
            return status && status.includes('out');
          }).length;
          inventoryDetails = [
            { label: "In Stock", value: inStock.toString() },
            { label: "Low Stock", value: lowStock.toString() },
            { label: "Out of Stock", value: outStock.toString() }
          ];
        }
      }

      // Calculate supplier metrics
      let supplierValue = "0";
      let supplierDetails = [{ label: "Total Rows", value: data.length.toString() }];
      
      if (hasSupplier) {
        const supplierCol = columns.find(c => c.toLowerCase().includes('supplier') || c.toLowerCase().includes('vendor'));
        if (supplierCol) {
          const uniqueSuppliers = new Set(data.map(row => row[supplierCol]).filter(Boolean));
          supplierValue = uniqueSuppliers.size.toString();
          supplierDetails = [
            { label: "Active Suppliers", value: uniqueSuppliers.size.toString() },
            { label: "Total Orders", value: data.length.toString() }
          ];
        }
      }

      // Calculate logistics metrics
      let logisticsValue = "0";
      let logisticsDetails = [{ label: "Total Records", value: data.length.toString() }];
      
      if (hasRoute) {
        const routeCol = columns.find(c => c.toLowerCase().includes('route') || c.toLowerCase().includes('delivery'));
        if (routeCol) {
          const uniqueRoutes = new Set(data.map(row => row[routeCol]).filter(Boolean));
          logisticsValue = uniqueRoutes.size.toString();
          logisticsDetails = [
            { label: "Active Routes", value: uniqueRoutes.size.toString() },
            { label: "Deliveries", value: data.length.toString() }
          ];
        }
      }

      res.json({
        inventory: {
          value: inventoryValue,
          unit: "items",
          change: "+0%",
          trend: "neutral",
          details: inventoryDetails
        },
        suppliers: {
          value: supplierValue,
          unit: "suppliers",
          change: "+0%",
          trend: "neutral",
          details: supplierDetails
        },
        logistics: {
          value: logisticsValue,
          unit: "routes",
          change: "+0%",
          trend: "neutral",
          details: logisticsDetails
        }
      });
    } catch (error) {
      console.error("Dashboard metrics error:", error);
      res.status(500).json({ error: "Failed to generate dashboard metrics" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
