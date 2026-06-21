import express from "express";
import path from "path";
import http from "http";
import { WebSocketServer, WebSocket } from "ws";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory data store for fallback/collaboration synchronization
let projects = [
  {
    id: "proj_1",
    name: "Apartemen Kemang Regency - Penthouse 3B",
    clientName: "Ibu Amanda Wijaya",
    clientEmail: "amanda.wijaya@example.com",
    category: "Interior Studio",
    startDate: "2026-06-01",
    targetEndDate: "2026-08-15",
    totalBudget: 450000000,
    spentBudget: 180000000,
    status: "Active",
    phases: [
      { id: "ph_1", name: "Concept Design & Layout Space", description: "Design mood board, layout selection, 3D visualization render", weight: 20, progress: 100, status: "Completed", lastUpdated: "2026-06-10", updatedBy: "Anya (Designer)" },
      { id: "ph_2", name: "Material Sourcing & Woodwork Design", description: "Choosing high-grade teak, select finishing (HPL vs Duco), brass details", weight: 20, progress: 85, status: "Ongoing", lastUpdated: "2026-06-18", updatedBy: "Rian (Carpenter/Producer)", notes: "HPL selection completed, customized duco paint arriving on site tomorrow." },
      { id: "ph_3", name: "Demolition & Site Preparation", description: "Clearing wall partitions, ceiling preparation", weight: 15, progress: 100, status: "Completed", lastUpdated: "2026-06-12", updatedBy: "Hadi (Project Manager)" },
      { id: "ph_4", name: "MEP Installation & Structured Fit-out", description: "Wiring, plumbing, custom hidden lightning", weight: 25, progress: 40, status: "Ongoing", lastUpdated: "2026-06-19", updatedBy: "Hadi (Project Manager)", notes: "Air conditioning lines completed. Indirect LED strip lighting installation underway." },
      { id: "ph_5", name: "Loose Furniture & Handover Setup", description: "Assembly of custom wardrobe, vanity, kitchen island fitment & deep clean", weight: 20, progress: 0, status: "Pending", lastUpdated: "2026-06-01", updatedBy: "Rian (Carpenter/Producer)" }
    ]
  },
  {
    id: "proj_2",
    name: "Villa Ubud Modern - Bali Residence",
    clientName: "Bapak Dewa Gede",
    clientEmail: "dewa.gede@example.com",
    category: "Architecture",
    startDate: "2026-05-10",
    targetEndDate: "2026-11-20",
    totalBudget: 1500000000,
    spentBudget: 420000000,
    status: "Active",
    phases: [
      { id: "ph_2_1", name: "Permit & Architectural Blueprinting", description: "Submitting IMB, drawing detailed mechanical structures", weight: 15, progress: 100, status: "Completed", lastUpdated: "2026-05-25", updatedBy: "Faris (Architect)" },
      { id: "ph_2_2", name: "Foundation & Rebar Structural Pouring", description: "Concrete footings, drainage, earthquake framing", weight: 25, progress: 90, status: "Ongoing", lastUpdated: "2026-06-18", updatedBy: "Hadi (Project Manager)", notes: "Heavy rains delayed the second slab pour by 2 days. Recovered with overtime." },
      { id: "ph_2_3", name: "Wall Partitions & Timber Framework", description: "Bricklaying, teak columns, roof trusses", weight: 20, progress: 20, status: "Ongoing", lastUpdated: "2026-06-20", updatedBy: "Hadi (Project Manager)" },
      { id: "ph_2_4", name: "Plastering, Roofing & Natural Stone Cladding", description: "Traditional Balinese sandstone installation, waterproofing", weight: 20, progress: 0, status: "Pending", lastUpdated: "2026-05-10", updatedBy: "Faris (Architect)" },
      { id: "ph_2_5", name: "Finishing, Landscaping & Clean Handover", description: "Infinity pool deck finish, tropical flora placement", weight: 20, progress: 0, status: "Pending", lastUpdated: "2026-05-10", updatedBy: "Anya (Designer)" }
    ]
  }
];

let tasks = [
  { id: "task_1", projectId: "proj_1", title: "Finalize Penthouse Vanity CAD Blueprint", description: "Revise master bathroom vanity dimensions to match new client mirror selections.", assignedTo: "Anya (Designer)", status: "In Progress", dueDate: "2026-06-24", priority: "High" },
  { id: "task_2", projectId: "proj_1", title: "Apply Teak Veneer Samples (Duco finishing)", description: "Prepare 3 sample blocks of teak veneering with matte clear finish for mockup review.", assignedTo: "Rian (Carpenter/Producer)", status: "Todo", dueDate: "2026-06-26", priority: "Medium" },
  { id: "task_3", projectId: "proj_2", title: "Approve Electrical Grid Node Diagram", description: "Milestone blueprint signoff for solar auxiliary integration.", assignedTo: "Faris (Architect)", status: "In Review", dueDate: "2026-06-22", priority: "High" },
  { id: "task_4", projectId: "proj_1", title: "Order custom gold recessed downlights", description: "Acquire 32 units of gold-bezel dimmable cob downlights.", assignedTo: "Hadi (Project Manager)", status: "Done", dueDate: "2026-06-15", priority: "Medium" }
];

let tickets = [
  { id: "tk_1", projectId: "proj_1", projectName: "Apartemen Kemang Regency - Penthouse 3B", title: "Air Conditioner Pipeline Relocation Request", description: "Client requests moving the split AC copper pipe from master bedroom west wall to north corner to preserve clean wood cladding profile.", createdBy: "Ibu Amanda Wijaya", creatorEmail: "amanda.wijaya@example.com", status: "Open", priority: "High", createdAt: "2026-06-19T09:30:00Z", category: "Design Revision" },
  { id: "tk_2", projectId: "proj_1", projectName: "Apartemen Kemang Regency - Penthouse 3B", title: "Quartz Kitchen Island Corner Crack Mitigation", description: "Minor hairline crack spotted on the edge of custom mock quartz slab. Needs epoxy resin filling or replacement.", createdBy: "Rian (Carpenter/Producer)", creatorEmail: "rian@broder.com", status: "In Progress", priority: "Urgent", createdAt: "2026-06-20T14:15:00Z", category: "Construction Issue" }
];

let notifications = [
  { id: "not_1", title: "New Revision Request", body: "Ibu Amanda Wijaya submitted AC pipe corridor relocation for Penthouse 3B.", timestamp: "2026-06-19T09:30:00Z", type: "ticket", read: false },
  { id: "not_2", title: "Milestone Completed", body: "Faris submitted Permit drawings for Ubud Villa Ubud. Approved by client.", timestamp: "2026-06-18T16:45:00Z", type: "project", read: true }
];

let chatMessages = [
  { id: "msg_1", senderEmail: "hadi@broder.com", senderName: "Hadi (Project Manager)", senderRole: "Project Manager", text: "Selamat pagi tim, pengerjaan kelistrikan untuk Apartemen Kemang hari ini fokus di area ruang tamu utama.", timestamp: "2026-06-21T08:00:00Z", projectId: "proj_1" },
  { id: "msg_2", senderEmail: "ian@broder.com", senderName: "Rian (Carpenter)", senderRole: "Carpenter/Producer", text: "Siap Pak, kerangka custom wardrobe hari ini mulai potong bahan di workshop BSD.", timestamp: "2026-06-21T08:15:00Z", projectId: "proj_1" }
];

// Seed databases for logistics & warehouse inventory
let warehouses = [
  { id: "wh_1", name: "BSD Serpong Main Workshop", address: "Gg. Sengon No. 42, BSD, Tangerang Selatan", manager: "Rian (Carpenter/Producer)" },
  { id: "wh_2", name: "Kemang Regency Transit Site", address: "Apartemen Kemang, Tower B, Lt. 3, Jakarta Selatan", manager: "Hadi (Project Manager)" }
];

let materials = [
  { id: "mat_1", name: "Plywood Teak Veneer 18mm", sku: "PLY-TK-18", category: "Woodwork", quantity: 65, unit: "Sheets", warehouseId: "wh_1", lowStockThreshold: 15 },
  { id: "mat_2", name: "Stainless Steel Trim Gold finish", sku: "TRM-GD-2M", category: "Metalwork", quantity: 120, unit: "Meters", warehouseId: "wh_1", lowStockThreshold: 30 },
  { id: "mat_3", name: "Duco Polyurethane White Matte", sku: "PUC-WHT-20", category: "Finishing", quantity: 8, unit: "Cans (20L)", warehouseId: "wh_1", lowStockThreshold: 5 },
  { id: "mat_4", name: "Nippon Paint Wall Filler", sku: "NIP-FL-10", category: "Finishing", quantity: 18, unit: "Cans", warehouseId: "wh_2", lowStockThreshold: 10 }
];

let tools = [
  { id: "tool_1", name: "Makita Circular Saw HS7600", serialNumber: "MK-7600-9831", condition: "Excellent", status: "Available", warehouseId: "wh_1" },
  { id: "tool_2", name: "BOSCH Cordless Drill GSR120", serialNumber: "BS-120-4491", condition: "Good", status: "Assigned", warehouseId: "wh_2", assignedToUser: "Rian (Carpenter)" },
  { id: "tool_3", name: "HVLP Paint Spray Gun Wagner", serialNumber: "WG-HVLP-102", condition: "Needs Maintenance", status: "Available", warehouseId: "wh_1" }
];

let inventoryLogs: any[] = [
  { id: "ilog_1", itemId: "mat_1", itemType: "material", itemName: "Plywood Teak Veneer 18mm", type: "Stock In", quantity: 45, toWarehouseId: "wh_1", recordedBy: "Rian (Carpenter)", timestamp: "2026-06-15T10:00:00Z", notes: "Regular restock from supplier PT Indokristal Surya." },
  { id: "ilog_2", itemId: "tool_2", itemType: "tool", itemName: "BOSCH Cordless Drill GSR120", type: "Transfer", quantity: 1, fromWarehouseId: "wh_1", toWarehouseId: "wh_2", recordedBy: "Hadi (PM)", timestamp: "2026-06-18T14:30:00Z", notes: "Moved to site to facilitate vanity installation." }
];

let bastDocuments = [
  { id: "bast_1", documentNumber: "012/BAST/NULIMID/VI/2026", projectId: "proj_1", projectName: "Apartemen Kemang Regency - Penthouse 3B", handoverDate: "2026-06-10", firstPartyName: "Hadi Pm", firstPartyRole: "Project Manager", secondPartyName: "Ibu Amanda Wijaya", secondPartyRole: "Client / Owner", scopeOfWorkHandover: "Penyelesaian Tahap 1: Konsep Tata Ruang, Pembongkaran Partisi Tembok, dan Site Clearance Lapangan.", status: "Fully Approved", signatureFirstParty: "Hadi (PM)", signatureSecondParty: "Amanda Wijaya", notes: "Handover untuk fase persiapan sipil disepakati lengkap." }
];

// Seed projects financial & RAB records
let financialTransactions = [
  { id: "fin_1", projectId: "proj_1", projectName: "Apartemen Kemang Regency - Penthouse 3B", type: "Income", amount: 135000000, category: "Down-payment (DP)", date: "2026-06-02", referenceInvoice: "INV-NBM-2601", description: "First Phase 30% Downpayment Received", recordedBy: "Hadi (PM)" },
  { id: "fin_2", projectId: "proj_1", projectName: "Apartemen Kemang Regency - Penthouse 3B", type: "Expense", amount: 45000000, category: "Material Sourcing", date: "2026-06-08", referenceInvoice: "INV-SPL-0833", description: "Purchase of Premium Teak Veneers and Duco Materials", recordedBy: "Rian (Carpenter)" },
  { id: "fin_3", projectId: "proj_1", projectName: "Apartemen Kemang Regency - Penthouse 3B", type: "Expense", amount: 12050000, category: "Labor Wages", date: "2026-06-12", referenceInvoice: "PAY-LAB-W1", description: "Weekly labor salary for demolition crew", recordedBy: "Hadi (PM)" }
];

let rabItems = [
  { id: "rab_1", projectId: "proj_1", category: "Preparations & Demolition", itemName: "Pekerjaan Pembongkaran Dinding & Pembersihan Area", volume: 1, unit: "Lot", unitPrice: 15000000, totalPrice: 15000000 },
  { id: "rab_2", projectId: "proj_1", category: "Woodwork Fabrication", itemName: "Pembuatan Wardrobe Master Bedroom Motif Teak Veneer", volume: 12, unit: "m2", unitPrice: 3200000, totalPrice: 38400000, ahsAnalysisId: "ahs_1" },
  { id: "rab_3", projectId: "proj_1", category: "Woodwork Fabrication", itemName: "Pembuatan Vanity Cabinet Kamar Mandi Kustom Ukuran", volume: 2.5, unit: "m2", unitPrice: 2800000, totalPrice: 7000000, ahsAnalysisId: "ahs_2" },
  { id: "rab_4", projectId: "proj_1", category: "Finishing Works", itemName: "Finishing Cat Duco Panel Dinding & Kitchen Island", volume: 30, unit: "m2", unitPrice: 650000, totalPrice: 19500000 },
  { id: "rab_5", projectId: "proj_1", category: "Electrical & MEP", itemName: "Instalasi LED Strip Hidden Warm White & Kabel Fitting", volume: 24, unit: "Meters", unitPrice: 180000, totalPrice: 4320000 }
];

let ahsAnalyses = [
  {
    id: "ahs_1",
    workName: "Pembuatan Wardrobe Teak Veneer Custom (per m2)",
    unitOutput: "m2",
    components: [
      { type: "Material", name: "Plywood 18mm Teak Veneer", coefficient: 0.8, price: 550000, total: 440000 },
      { type: "Material", name: "Solid Teak Edging Wood & Glue", coefficient: 1.5, price: 80500, total: 120750 },
      { type: "Labor", name: "Kepala Tukang Kayu Premium", coefficient: 0.4, price: 200000, total: 80000 },
      { type: "Labor", name: "Tukang Kayu Halus", coefficient: 1.2, price: 150000, total: 180000 },
      { type: "Equipment", name: "Alat Pemotor & Mesin Amplas", coefficient: 1.0, price: 50000, total: 50000 }
    ],
    overheadPercentage: 10,
    totalUnitPrice: 957825
  },
  {
    id: "ahs_2",
    workName: "Custom Vanity Cabinet Premium (per m2)",
    unitOutput: "m2",
    components: [
      { type: "Material", name: "Multiplex Blockboard 18mm", coefficient: 0.6, price: 320000, total: 192000 },
      { type: "Material", name: "HPL Gloss White Waterproofing", coefficient: 2.2, price: 120000, total: 264000 },
      { type: "Labor", name: "Tukang Kayu Khusus Basahan", coefficient: 1.5, price: 160000, total: 240000 },
      { type: "Equipment", name: "Alat Bor, Skrup & Sealant", coefficient: 1.0, price: 35000, total: 35000 }
    ],
    overheadPercentage: 12,
    totalUnitPrice: 818720
  }
];

// Server-sent HTTP API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", time: new Date() });
});

app.get("/api/projects", (req, res) => {
  res.json(projects);
});

app.get("/api/tasks", (req, res) => {
  res.json(tasks);
});

app.get("/api/tickets", (req, res) => {
  res.json(tickets);
});

app.get("/api/notifications", (req, res) => {
  res.json(notifications);
});

app.get("/api/chat", (req, res) => {
  res.json(chatMessages);
});

// Logistics & Warehouse Inventory endpoints
app.get("/api/warehouses", (req, res) => {
  res.json(warehouses);
});

app.get("/api/materials", (req, res) => {
  res.json(materials);
});

app.get("/api/tools", (req, res) => {
  res.json(tools);
});

app.get("/api/inventory-logs", (req, res) => {
  res.json(inventoryLogs);
});

app.get("/api/bast-documents", (req, res) => {
  res.json(bastDocuments);
});

app.get("/api/financials", (req, res) => {
  res.json(financialTransactions);
});

app.get("/api/rab", (req, res) => {
  res.json(rabItems);
});

app.get("/api/ahs", (req, res) => {
  res.json(ahsAnalyses);
});

// POST Operations & Stock Handovers
app.post("/api/materials", (req, res) => {
  const item = {
    id: `mat_${Date.now()}`,
    name: req.body.name || "Unnamed Material",
    sku: req.body.sku || `SKU-${Date.now().toString().slice(-6)}`,
    category: req.body.category || "Woodwork",
    quantity: Number(req.body.quantity) || 0,
    unit: req.body.unit || "pcs",
    warehouseId: req.body.warehouseId || "wh_1",
    lowStockThreshold: Number(req.body.lowStockThreshold) || 10
  };
  materials.push(item);
  
  // Log
  const log = {
    id: `ilog_${Date.now()}`,
    itemId: item.id,
    itemType: "material" as const,
    itemName: item.name,
    type: "Stock In" as const,
    quantity: item.quantity,
    toWarehouseId: item.warehouseId,
    recordedBy: req.body.recordedBy || "System Admin",
    timestamp: new Date().toISOString(),
    notes: "Initial material creation restock."
  };
  inventoryLogs.unshift(log);

  broadcastToAll({ type: "SYNC_MATERIAL", data: item });
  broadcastToAll({ type: "SYNC_INVENTORY_LOG", data: log });
  res.status(201).json(item);
});

app.post("/api/materials/stock-adjust", (req, res) => {
  const { id, quantity, type, notes, recordedBy, warehouseId } = req.body;
  const idx = materials.findIndex(m => m.id === id);
  if (idx !== -1) {
    const qtyChange = Number(quantity);
    let originalQty = materials[idx].quantity;
    if (type === "Stock Out") {
      materials[idx].quantity = Math.max(0, originalQty - qtyChange);
    } else {
      materials[idx].quantity = originalQty + qtyChange;
    }
    
    // Log
    const log = {
      id: `ilog_${Date.now()}`,
      itemId: id,
      itemType: "material" as const,
      itemName: materials[idx].name,
      type,
      quantity: qtyChange,
      fromWarehouseId: type === "Stock Out" ? materials[idx].warehouseId : undefined,
      toWarehouseId: type === "Stock In" ? materials[idx].warehouseId : (warehouseId || materials[idx].warehouseId),
      recordedBy: recordedBy || "System Log",
      timestamp: new Date().toISOString(),
      notes: notes || ""
    };
    inventoryLogs.unshift(log);
    
    broadcastToAll({ type: "SYNC_MATERIAL_UPDATE", data: materials[idx] });
    broadcastToAll({ type: "SYNC_INVENTORY_LOG", data: log });
    res.json({ material: materials[idx], log });
  } else {
    res.status(404).json({ error: "Material not found" });
  }
});

app.post("/api/tools", (req, res) => {
  const item = {
    id: `tool_${Date.now()}`,
    name: req.body.name || "Unnamed Tool",
    serialNumber: req.body.serialNumber || `SN-${Date.now().toString().slice(-6)}`,
    condition: req.body.condition || "Excellent",
    status: req.body.status || "Available",
    warehouseId: req.body.warehouseId || "wh_1",
    assignedToUser: req.body.assignedToUser
  };
  tools.push(item);
  
  // Log
  const log = {
    id: `ilog_${Date.now()}`,
    itemId: item.id,
    itemType: "tool" as const,
    itemName: item.name,
    type: "Stock In" as const,
    quantity: 1,
    toWarehouseId: item.warehouseId,
    recordedBy: req.body.recordedBy || "System Admin",
    timestamp: new Date().toISOString(),
    notes: `Initial tool commissioning. Condition: ${item.condition}`
  };
  inventoryLogs.unshift(log);

  broadcastToAll({ type: "SYNC_TOOL", data: item });
  broadcastToAll({ type: "SYNC_INVENTORY_LOG", data: log });
  res.status(201).json(item);
});

app.put("/api/tools/:id", (req, res) => {
  const idx = tools.findIndex(t => t.id === req.params.id);
  if (idx !== -1) {
    const original = { ...tools[idx] };
    tools[idx] = { ...tools[idx], ...req.body };
    
    // Log tool changes (e.g. assignment or condition update)
    let logType: "Condition Update" | "Transfer" = "ConditionUpdate" as any;
    let notesText = "";
    if (original.status !== tools[idx].status || original.assignedToUser !== tools[idx].assignedToUser) {
      logType = "Transfer" as any;
      notesText = `Status: ${original.status} → ${tools[idx].status}. Holder: ${tools[idx].assignedToUser || "None"}`;
    } else if (original.condition !== tools[idx].condition) {
      logType = "Condition Update" as any;
      notesText = `Condition: ${original.condition} → ${tools[idx].condition}`;
    } else {
      logType = "Condition Update" as any;
      notesText = "Tool details updated.";
    }

    const log = {
      id: `ilog_${Date.now()}`,
      itemId: tools[idx].id,
      itemType: "tool" as const,
      itemName: tools[idx].name,
      type: logType as any,
      quantity: 1,
      recordedBy: req.body.recordedBy || "System User",
      timestamp: new Date().toISOString(),
      notes: notesText
    };
    inventoryLogs.unshift(log);

    broadcastToAll({ type: "SYNC_TOOL_UPDATE", data: tools[idx] });
    broadcastToAll({ type: "SYNC_INVENTORY_LOG", data: log });
    res.json(tools[idx]);
  } else {
    res.status(404).json({ error: "Tool not found" });
  }
});

// BAST Certificate Endpoints
app.post("/api/bast-documents", (req, res) => {
  const doc = {
    id: `bast_${Date.now()}`,
    documentNumber: req.body.documentNumber || `BAST/NULIMID/${Date.now().toString().slice(-4)}`,
    projectId: req.body.projectId,
    projectName: req.body.projectName || "NULIMID Project",
    handoverDate: req.body.handoverDate || new Date().toISOString().split('T')[0],
    firstPartyName: req.body.firstPartyName || "Hadi (PM)",
    firstPartyRole: req.body.firstPartyRole || "Project Manager",
    secondPartyName: req.body.secondPartyName || "Client Representative",
    secondPartyRole: req.body.secondPartyRole || "Client Office",
    scopeOfWorkHandover: req.body.scopeOfWorkHandover || "Penyelesaian fabrikasi material.",
    status: req.body.status || "Draft",
    signatureFirstParty: req.body.signatureFirstParty,
    signatureSecondParty: req.body.signatureSecondParty,
    notes: req.body.notes || ""
  };
  bastDocuments.unshift(doc);
  
  // Create a real-time notification
  const notif = {
    id: `not_${Date.now()}`,
    title: "New BAST Handover Drafted",
    body: `${doc.documentNumber} created for ${doc.projectName}. Needs client signature.`,
    timestamp: new Date().toISOString(),
    type: "project" as const,
    read: false
  };
  notifications.unshift(notif);

  broadcastToAll({ type: "SYNC_NOTIFICATION", data: notif });
  broadcastToAll({ type: "SYNC_BAST", data: doc });
  res.status(201).json(doc);
});

app.put("/api/bast-documents/:id", (req, res) => {
  const idx = bastDocuments.findIndex(d => d.id === req.params.id);
  if (idx !== -1) {
    bastDocuments[idx] = { ...bastDocuments[idx], ...req.body };
    
    // Notify if fully completed
    if (req.body.status === "Fully Approved") {
      const notif = {
        id: `not_${Date.now()}`,
        title: "BAST Handover Approved",
        body: `Digital BAST ${bastDocuments[idx].documentNumber} has been fully signed and approved by project owner!`,
        timestamp: new Date().toISOString(),
        type: "project" as const,
        read: false
      };
      notifications.unshift(notif);
      broadcastToAll({ type: "SYNC_NOTIFICATION", data: notif });
    }

    broadcastToAll({ type: "SYNC_BAST_UPDATE", data: bastDocuments[idx] });
    res.json(bastDocuments[idx]);
  } else {
    res.status(404).json({ error: "BAST document not found" });
  }
});

// Accounting Ledger Endpoints
app.post("/api/financials", (req, res) => {
  const trx = {
    id: `fin_${Date.now()}`,
    projectId: req.body.projectId || "proj_1",
    projectName: req.body.projectName || "NULIMID Project",
    type: req.body.type || "Expense",
    amount: Number(req.body.amount) || 0,
    category: req.body.category || "Material Sourcing",
    date: req.body.date || new Date().toISOString().split('T')[0],
    referenceInvoice: req.body.referenceInvoice || `INV-${Date.now().toString().slice(-4)}`,
    description: req.body.description || "",
    recordedBy: req.body.recordedBy || "System"
  };
  financialTransactions.unshift(trx);

  // Update spent Budget dynamically on projects
  const pIdx = projects.findIndex(p => p.id === trx.projectId);
  if (pIdx !== -1) {
    if (trx.type === "Expense") {
      projects[pIdx].spentBudget += trx.amount;
    } else {
      // Income increases cash tracking but total budget holds overall contract value
    }
    broadcastToAll({ type: "SYNC_PROJECT_UPDATE", data: projects[pIdx] });
  }

  broadcastToAll({ type: "SYNC_FINANCIAL", data: trx });
  res.status(201).json(trx);
});

// RAB Budget Items Endpoints
app.post("/api/rab", (req, res) => {
  const item = {
    id: `rab_${Date.now()}`,
    projectId: req.body.projectId,
    category: req.body.category || "Woodwork Fabrication",
    itemName: req.body.itemName || "Unnamed RAB Line",
    volume: Number(req.body.volume) || 1,
    unit: req.body.unit || "unit",
    unitPrice: Number(req.body.unitPrice) || 0,
    totalPrice: (Number(req.body.volume) || 1) * (Number(req.body.unitPrice) || 0),
    ahsAnalysisId: req.body.ahsAnalysisId
  };
  rabItems.push(item);
  broadcastToAll({ type: "SYNC_RAB", data: item });
  res.status(201).json(item);
});

app.delete("/api/rab/:id", (req, res) => {
  const idx = rabItems.findIndex(r => r.id === req.params.id);
  if (idx !== -1) {
    const deletedId = rabItems[idx].id;
    rabItems.splice(idx, 1);
    broadcastToAll({ type: "SYNC_RAB_DELETE", data: deletedId });
    res.json({ success: true, id: deletedId });
  } else {
    res.status(404).json({ error: "RAB item not found" });
  }
});

// Unit Price Analysis (AHS) Endpoints
app.post("/api/ahs", (req, res) => {
  const analysis = {
    id: `ahs_${Date.now()}`,
    workName: req.body.workName || "Unnamed Custom Craftwork Unit",
    unitOutput: req.body.unitOutput || "m2",
    components: req.body.components || [],
    overheadPercentage: Number(req.body.overheadPercentage) || 10,
    totalUnitPrice: Number(req.body.totalUnitPrice) || 0
  };
  ahsAnalyses.push(analysis);
  broadcastToAll({ type: "SYNC_AHS", data: analysis });
  res.status(201).json(analysis);
});

// Create/Update APIs
app.post("/api/projects", (req, res) => {
  const newProject = {
    id: `proj_${Date.now()}`,
    name: req.body.name || "Untitled Project",
    clientName: req.body.clientName || "Walk-In Client",
    clientEmail: req.body.clientEmail || "client@example.com",
    category: req.body.category || "Interior Studio",
    startDate: req.body.startDate || new Date().toISOString().split('T')[0],
    targetEndDate: req.body.targetEndDate || new Date().toISOString().split('T')[0],
    totalBudget: Number(req.body.totalBudget) || 0,
    spentBudget: Number(req.body.spentBudget) || 0,
    status: req.body.status || "Planning",
    phases: req.body.phases || []
  };
  projects.push(newProject);
  broadcastToAll({ type: "SYNC_PROJECT", data: newProject });
  res.status(201).json(newProject);
});

app.put("/api/projects/:id", (req, res) => {
  const { id } = req.params;
  const index = projects.findIndex(p => p.id === id);
  if (index !== -1) {
    projects[index] = { ...projects[index], ...req.body };
    broadcastToAll({ type: "SYNC_PROJECT_UPDATE", data: projects[index] });
    res.json(projects[index]);
  } else {
    res.status(404).json({ error: "Project not found" });
  }
});

app.post("/api/tasks", (req, res) => {
  const newTask = {
    id: `task_${Date.now()}`,
    projectId: req.body.projectId || "proj_1",
    title: req.body.title || "New Task",
    description: req.body.description || "",
    assignedTo: req.body.assignedTo || "Unassigned",
    assignedToRole: req.body.assignedToRole || "Designer",
    status: req.body.status || "Todo",
    dueDate: req.body.dueDate || new Date().toISOString().split('T')[0],
    priority: req.body.priority || "Medium",
    syncedToGoogleTasks: req.body.syncedToGoogleTasks || false,
    googleTaskId: req.body.googleTaskId || ""
  };
  tasks.push(newTask);

  // Auto-generate a real-time notification
  const notif = {
    id: `not_${Date.now()}`,
    title: "New Task Assigned",
    body: `${newTask.assignedTo} assigned to: ${newTask.title}`,
    timestamp: new Date().toISOString(),
    type: "task",
    read: false
  };
  notifications.unshift(notif);
  broadcastToAll({ type: "SYNC_NOTIFICATION", data: notif });
  broadcastToAll({ type: "SYNC_TASK", data: newTask });
  res.status(201).json(newTask);
});

app.put("/api/tasks/:id", (req, res) => {
  const { id } = req.params;
  const index = tasks.findIndex(t => t.id === id);
  if (index !== -1) {
    tasks[index] = { ...tasks[index], ...req.body };
    // Broadcast updates
    broadcastToAll({ type: "SYNC_TASK_UPDATE", data: tasks[index] });
    res.json(tasks[index]);
  } else {
    res.status(404).json({ error: "Task not found" });
  }
});

app.post("/api/tickets", (req, res) => {
  const newTicket = {
    id: `tk_${Date.now()}`,
    projectId: req.body.projectId || "proj_1",
    projectName: req.body.projectName || "Broder Studio Project",
    title: req.body.title || "Reported Issue",
    description: req.body.description || "",
    createdBy: req.body.createdBy || "Visitor",
    creatorEmail: req.body.creatorEmail || "visitor@example.com",
    status: "Open",
    priority: req.body.priority || "Medium",
    createdAt: new Date().toISOString(),
    category: req.body.category || "Other"
  };
  tickets.push(newTicket);

  const notif = {
    id: `not_${Date.now()}`,
    title: "New Ticket Opened",
    body: `[${newTicket.category}] ${newTicket.title} of ${newTicket.projectName}`,
    timestamp: new Date().toISOString(),
    type: "ticket",
    read: false
  };
  notifications.unshift(notif);
  broadcastToAll({ type: "SYNC_NOTIFICATION", data: notif });
  broadcastToAll({ type: "SYNC_TICKET", data: newTicket });
  res.status(201).json(newTicket);
});

app.put("/api/tickets/:id", (req, res) => {
  const { id } = req.params;
  const index = tickets.findIndex(t => t.id === id);
  if (index !== -1) {
    tickets[index] = { ...tickets[index], ...req.body };
    broadcastToAll({ type: "SYNC_TICKET_UPDATE", data: tickets[index] });
    res.json(tickets[index]);
  } else {
    res.status(404).json({ error: "Ticket not found" });
  }
});

app.post("/api/notifications/mark-read", (req, res) => {
  notifications = notifications.map(n => ({ ...n, read: true }));
  broadcastToAll({ type: "SYNC_NOTIFICATION_READ_ALL" });
  res.json({ success: true });
});

// Setup Node HTTP Server
const server = http.createServer(app);

// WebSocket Server initialization
const wss = new WebSocketServer({ noServer: true });

// Handle WebSocket upgrade manually to support Vite Dev middleware correctly
server.on("upgrade", (request, socket, head) => {
  const pathname = request.url;
  // If the pathname matches Vite's internal WS trigger, let Vite handle it
  if (request.headers.upgrade === "websocket" && !pathname?.includes("/vite")) {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit("connection", ws, request);
    });
  }
});

const clients = new Set<WebSocket>();

wss.on("connection", (ws) => {
  clients.add(ws);

  // Send initial data to connected client
  ws.send(JSON.stringify({
    type: "INITIAL_SYNC",
    data: { 
      projects, 
      tasks, 
      tickets, 
      notifications, 
      chatMessages,
      warehouses,
      materials,
      tools,
      inventoryLogs,
      bastDocuments,
      financialTransactions,
      rabItems,
      ahsAnalyses
    }
  }));

  ws.on("message", (message) => {
    try {
      const parsed = JSON.parse(message.toString());
      if (parsed.type === "SEND_MESSAGE") {
        const msg = {
          id: `msg_${Date.now()}`,
          senderEmail: parsed.data.senderEmail || "anonymous@broder.com",
          senderName: parsed.data.senderName || "Guest",
          senderRole: parsed.data.senderRole || "Client",
          text: parsed.data.text || "",
          timestamp: new Date().toISOString(),
          projectId: parsed.data.projectId || "proj_1"
        };
        chatMessages.push(msg);
        broadcastToAll({ type: "NEW_MESSAGE", data: msg });
      } else if (parsed.type === "BROADCAST_EDIT") {
        // Broadcast custom layouts/drawing boards or dynamic cursor adjustments for live visual tracking
        broadcastToAllExcept(ws, parsed);
      }
    } catch (e) {
      console.error("Error parsing WS signal:", e);
    }
  });

  ws.on("close", () => {
    clients.delete(ws);
  });
});

function broadcastToAll(payload: any) {
  const msg = JSON.stringify(payload);
  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(msg);
    }
  });
}

function broadcastToAllExcept(excludeWs: WebSocket, payload: any) {
  const msg = JSON.stringify(payload);
  clients.forEach((client) => {
    if (client !== excludeWs && client.readyState === WebSocket.OPEN) {
      client.send(msg);
    }
  });
}

// Enable Vite dev server in non-production mode
const isProd = process.env.NODE_ENV === "production";
async function boostrapServer() {
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    // Use vite middleware
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Broder Operational Server running at http://localhost:${PORT}`);
  });
}

boostrapServer().catch((e) => {
  console.error("Server failure during boostrap:", e);
});
