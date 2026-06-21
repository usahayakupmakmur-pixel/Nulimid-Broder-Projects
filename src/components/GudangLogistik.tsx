import React, { useState } from "react";
import { 
  Building2, 
  Package, 
  Wrench, 
  FileSignature, 
  History, 
  Plus, 
  ArrowLeftRight, 
  AlertTriangle, 
  Search, 
  Check, 
  User, 
  Calendar,
  Layers,
  CheckCircle,
  FileText
} from "lucide-react";
import { 
  Project, 
  UserRole,
  Warehouse, 
  MaterialItem, 
  ToolItem, 
  InventoryLog, 
  BastDocument,
  MaterialCategory,
  ToolCondition,
  ToolStatus
} from "../types";

interface GudangLogistikProps {
  projects: Project[];
  activeRole: UserRole;
  warehouses: Warehouse[];
  materials: MaterialItem[];
  tools: ToolItem[];
  inventoryLogs: InventoryLog[];
  bastDocuments: BastDocument[];
  onRefresh: () => void;
}

export function GudangLogistik({
  projects,
  activeRole,
  warehouses,
  materials,
  tools,
  inventoryLogs,
  bastDocuments,
  onRefresh
}: GudangLogistikProps) {
  const [subTab, setSubTab] = useState<"warehouses" | "tools" | "bast" | "logs">("warehouses");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>("all");

  // Material Form Modal / Toggle State
  const [isAddMaterialOpen, setIsAddMaterialOpen] = useState(false);
  const [newMaterial, setNewMaterial] = useState({
    name: "",
    sku: "",
    category: "Woodwork" as MaterialCategory,
    quantity: 0,
    unit: "Sheets",
    warehouseId: warehouses[0]?.id || "wh_1",
    lowStockThreshold: 10
  });

  // Stock Adjustment Form State
  const [adjustingMaterial, setAdjustingMaterial] = useState<MaterialItem | null>(null);
  const [adjustQty, setAdjustQty] = useState(1);
  const [adjustType, setAdjustType] = useState<"Stock In" | "Stock Out">("Stock In");
  const [adjustNotes, setAdjustNotes] = useState("");

  // Tool allocation State
  const [allocatingTool, setAllocatingTool] = useState<ToolItem | null>(null);
  const [assigneeName, setAssigneeName] = useState("");
  const [toolStatus, setToolStatus] = useState<ToolStatus>("Assigned");
  const [toolCondition, setToolCondition] = useState<ToolCondition>("Excellent");

  // New Tool General Form State
  const [isAddToolOpen, setIsAddToolOpen] = useState(false);
  const [newTool, setNewTool] = useState({
    name: "",
    serialNumber: "",
    condition: "Excellent" as ToolCondition,
    status: "Available" as ToolStatus,
    warehouseId: warehouses[0]?.id || "wh_1"
  });

  // BAST Handover Form State
  const [isDraftBastOpen, setIsDraftBastOpen] = useState(false);
  const [newBast, setNewBast] = useState({
    projectId: projects[0]?.id || "",
    projectName: projects[0]?.name || "",
    documentNumber: "",
    handoverDate: new Date().toISOString().split("T")[0],
    firstPartyName: "Hadi Pm",
    firstPartyRole: "Project Manager",
    secondPartyName: "",
    secondPartyRole: "Client Representative",
    scopeOfWorkHandover: "",
    notes: ""
  });

  // Signature and approval state
  const [selectedBast, setSelectedBast] = useState<BastDocument | null>(null);
  const [pmSigName, setPmSigName] = useState("");
  const [clientSigName, setClientSigName] = useState("");

  // Submit Operations
  const handleAddNewMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMaterial.name) return;
    try {
      const response = await fetch("/api/materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newMaterial,
          recordedBy: `PM (${activeRole})`
        })
      });
      if (response.ok) {
        setIsAddMaterialOpen(false);
        setNewMaterial({
          name: "",
          sku: "",
          category: "Woodwork",
          quantity: 0,
          unit: "Sheets",
          warehouseId: warehouses[0]?.id || "wh_1",
          lowStockThreshold: 10
        });
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAdjustStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingMaterial) return;
    try {
      const response = await fetch("/api/materials/stock-adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: adjustingMaterial.id,
          quantity: adjustQty,
          type: adjustType,
          notes: adjustNotes,
          recordedBy: `PM (${activeRole})`
        })
      });
      if (response.ok) {
        setAdjustingMaterial(null);
        setAdjustQty(1);
        setAdjustNotes("");
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddNewTool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTool.name) return;
    try {
      const response = await fetch("/api/tools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newTool,
          recordedBy: `PM (${activeRole})`
        })
      });
      if (response.ok) {
        setIsAddToolOpen(false);
        setNewTool({
          name: "",
          serialNumber: "",
          condition: "Excellent",
          status: "Available",
          warehouseId: warehouses[0]?.id || "wh_1"
        });
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateToolAllocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allocatingTool) return;
    try {
      const isAvailable = toolStatus === "Available";
      const payload = {
        status: toolStatus,
        condition: toolCondition,
        assignedToUser: isAvailable ? "" : assigneeName || allocatingTool.assignedToUser,
        recordedBy: `Admin (${activeRole})`
      };
      const response = await fetch(`/api/tools/${allocatingTool.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (response.ok) {
        setAllocatingTool(null);
        setAssigneeName("");
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDraftBast = async (e: React.FormEvent) => {
    e.preventDefault();
    const selProj = projects.find(p => p.id === newBast.projectId);
    const projName = selProj ? selProj.name : "NULIMID Project";
    const docNum = newBast.documentNumber || `${Date.now().toString().slice(-3)}/BAST/NULIMID-PROJ/PM/VI/2026`;
    
    try {
      const response = await fetch("/api/bast-documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newBast,
          projectName: projName,
          documentNumber: docNum,
          status: "Draft"
        })
      });
      if (response.ok) {
        setIsDraftBastOpen(false);
        setNewBast({
          projectId: projects[0]?.id || "",
          projectName: projects[0]?.name || "",
          documentNumber: "",
          handoverDate: new Date().toISOString().split("T")[0],
          firstPartyName: "Hadi Pm",
          firstPartyRole: "Project Manager",
          secondPartyName: "",
          secondPartyRole: "Client Representative",
          scopeOfWorkHandover: "",
          notes: ""
        });
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSignBast = async (party: "PM" | "Client") => {
    if (!selectedBast) return;
    const updatePayload: Partial<BastDocument> = {};
    if (party === "PM") {
      updatePayload.signatureFirstParty = pmSigName || "Hadi (PM)";
      updatePayload.status = selectedBast.status === "Draft" ? "Signed By PM" : "Fully Approved";
    } else {
      updatePayload.signatureSecondParty = clientSigName || "Amanda Wijaya";
      updatePayload.status = "Fully Approved";
    }

    try {
      const response = await fetch(`/api/bast-documents/${selectedBast.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatePayload)
      });
      if (response.ok) {
        const updatedDoc = await response.json();
        setSelectedBast(updatedDoc);
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Filter logics
  const filteredMaterials = materials.filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) || m.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesWarehouse = selectedWarehouseId === "all" || m.warehouseId === selectedWarehouseId;
    return matchesSearch && matchesWarehouse;
  });

  const lowStockMaterials = materials.filter(m => m.quantity <= m.lowStockThreshold);

  return (
    <div className="space-y-6" id="gudang_module_wrapper">
      {/* Title Header with descriptive minimalist style */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 font-sans">
            Logistics & Warehouses Inventory
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Real-time material assets tracking, handovers BAST, physical conditions and distribution nodes.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-700">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse"></span>
            Operational Active ({warehouses.length} Nodes)
          </span>
          <button 
            onClick={onRefresh}
            className="flex items-center gap-2 text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-lg border border-gray-200 transition-colors"
          >
            Sync State
          </button>
        </div>
      </div>

      {/* Threshold Alerts */}
      {lowStockMaterials.length > 0 && (
        <div className="bg-amber-50 border border-amber-200/60 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={18} />
          <div className="text-sm text-amber-900 leading-tight">
            <span className="font-semibold">Low Stock Threshold Warnings:</span> {lowStockMaterials.length} critical supplies are running low. Teak plywood, sealants, or decorative elements need purchase reconciliation.
          </div>
        </div>
      )}

      {/* Sub tabs Navigation */}
      <div className="flex items-center border-b border-gray-200 gap-1 overflow-x-auto">
        <button
          onClick={() => setSubTab("warehouses")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-all shrink-0 ${
            subTab === "warehouses" 
              ? "border-gray-900 text-gray-900 font-semibold" 
              : "border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300"
          }`}
        >
          <Building2 size={16} />
          Warehouse Material Stores
        </button>
        <button
          onClick={() => setSubTab("tools")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-all shrink-0 ${
            subTab === "tools" 
              ? "border-gray-900 text-gray-900 font-semibold" 
              : "border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300"
          }`}
        >
          <Wrench size={16} />
          Tools & Work Equipment ({tools.length})
        </button>
        <button
          onClick={() => setSubTab("bast")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-all shrink-0 ${
            subTab === "bast" 
              ? "border-gray-900 text-gray-900 font-semibold" 
              : "border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300"
          }`}
        >
          <FileSignature size={16} />
          Berita Acara Handovers (BAST)
        </button>
        <button
          onClick={() => setSubTab("logs")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-all shrink-0 ${
            subTab === "logs" 
              ? "border-gray-900 text-gray-900 font-semibold" 
              : "border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300"
          }`}
        >
          <History size={16} />
          Logistics History Journal
        </button>
      </div>

      {subTab === "warehouses" && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left panel: Warehouses and categories select */}
          <div className="lg:col-span-1 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Warehouses & Sites</h3>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setSelectedWarehouseId("all")}
                className={`text-left p-3 rounded-xl border transition-all ${
                  selectedWarehouseId === "all" 
                    ? "bg-slate-900 text-white border-slate-900" 
                    : "bg-white hover:bg-gray-50 text-gray-700 border-gray-200"
                }`}
              >
                <div className="font-semibold text-sm">All Storage Facilities</div>
                <div className="text-xs opacity-75 mt-0.5">{materials.reduce((sum, item) => sum + item.quantity, 0)} Total Stock Ledger Items</div>
              </button>

              {warehouses.map(w => (
                <button
                  key={w.id}
                  onClick={() => setSelectedWarehouseId(w.id)}
                  className={`text-left p-3 rounded-xl border transition-all ${
                    selectedWarehouseId === w.id 
                      ? "bg-slate-900 text-white border-slate-900" 
                      : "bg-white hover:bg-gray-50 text-gray-700 border-gray-200"
                  }`}
                >
                  <div className="font-semibold text-sm">{w.name}</div>
                  <div className="text-xs opacity-80 mt-1 truncate">{w.address}</div>
                  <div className="text-[10px] mt-2 font-mono flex items-center gap-1">
                    <User size={10} /> Mgr: {w.manager}
                  </div>
                </button>
              ))}
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-2">
              <div className="text-xs font-semibold text-gray-500">Categories Ledger</div>
              <div className="text-xs font-mono text-gray-800 space-y-1">
                <div className="flex justify-between py-1 border-b border-gray-100">
                  <span>Woodwork Plywood:</span>
                  <span>{materials.filter(m => m.category === "Woodwork").length} Items</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-100">
                  <span>Finishing Duco/PU:</span>
                  <span>{materials.filter(m => m.category === "Finishing").length} Items</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-100">
                  <span>M&E Fittings:</span>
                  <span>{materials.filter(m => m.category === "Electrical").length} Items</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right panel: Materials list and filters */}
          <div className="lg:col-span-3 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Query by Material, SKU or Finish..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white pl-9 pr-4 py-1.5 rounded-xl border border-gray-200 text-sm focus:outline-hidden focus:border-gray-900"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setIsAddMaterialOpen(true)}
                  className="flex items-center gap-1.5 bg-slate-900 text-white rounded-lg px-3 py-1.5 text-xs font-semibold hover:bg-slate-800 transition-colors"
                >
                  <Plus size={14} /> Add Raw Material
                </button>
              </div>
            </div>

            {/* List Table of Materials */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-xs font-mono uppercase tracking-wider border-b border-gray-200">
                    <th className="p-3 pl-4">SKU / Item Name</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Current Quantity</th>
                    <th className="p-3">Store Node</th>
                    <th className="p-3 text-right pr-4">Operations</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredMaterials.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center p-8 text-gray-400 text-xs">
                        No materials found matching filters context.
                      </td>
                    </tr>
                  ) : filteredMaterials.map(m => {
                    const isLow = m.quantity <= m.lowStockThreshold;
                    const wh = warehouses.find(w => w.id === m.warehouseId);
                    return (
                      <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                        <td className="p-3 pl-4">
                          <div className="font-semibold text-gray-900">{m.name}</div>
                          <div className="text-xs text-gray-400 font-mono mt-0.5">{m.sku}</div>
                        </td>
                        <td className="p-3">
                          <span className="inline-flex px-2 py-0.5 rounded-sm text-[10px] font-mono bg-gray-100 text-gray-600 uppercase">
                            {m.category}
                          </span>
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <span className={`font-mono font-semibold text-sm ${isLow ? "text-amber-600" : "text-gray-900"}`}>
                              {m.quantity} {m.unit}
                            </span>
                            {isLow && (
                              <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-sm font-semibold">
                                Low stock
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="text-xs text-gray-600">{wh ? wh.name : "Unregistered Site"}</div>
                        </td>
                        <td className="p-3 text-right pr-4">
                          <button
                            onClick={() => setAdjustingMaterial(m)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded-sm"
                          >
                            <ArrowLeftRight size={10} /> In / Out
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add Material Modal Box */}
          {isAddMaterialOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-xl max-w-md w-full p-6 space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900 flex items-center gap-1.5">
                    <Package className="text-slate-800" size={18} /> Add New Raw Material
                  </h3>
                  <button 
                    onClick={() => setIsAddMaterialOpen(false)}
                    className="text-gray-400 hover:text-gray-700 font-semibold"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleAddNewMaterial} className="space-y-3 text-xs text-gray-700">
                  <div>
                    <label className="block mb-1 font-semibold">Material Designation Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Teak Plywood Veneer 18mm Solo Special"
                      value={newMaterial.name}
                      onChange={e => setNewMaterial({...newMaterial, name: e.target.value})}
                      className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block mb-1 font-semibold">Unique SKU</label>
                      <input
                        type="text"
                        placeholder="e.g. PLY-TK18-SLS"
                        value={newMaterial.sku}
                        onChange={e => setNewMaterial({...newMaterial, sku: e.target.value})}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold">Category Segment</label>
                      <select
                        value={newMaterial.category}
                        onChange={e => setNewMaterial({...newMaterial, category: e.target.value as MaterialCategory})}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                      >
                        <option value="Woodwork">Woodwork / Timber</option>
                        <option value="Metalwork">Metalwork / Hardware</option>
                        <option value="Finishing">Finishing / Adhesives</option>
                        <option value="Electrical">Electrical / Lighting</option>
                        <option value="Fasteners">Fasteners / Screws</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block mb-1 font-semibold">Init Quantity</label>
                      <input
                        type="number"
                        min="0"
                        value={newMaterial.quantity}
                        onChange={e => setNewMaterial({...newMaterial, quantity: Number(e.target.value)})}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold">Measurable Unit</label>
                      <input
                        type="text"
                        placeholder="Sheets / Meters"
                        value={newMaterial.unit}
                        onChange={e => setNewMaterial({...newMaterial, unit: e.target.value})}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold">Threshold</label>
                      <input
                        type="number"
                        min="1"
                        value={newMaterial.lowStockThreshold}
                        onChange={e => setNewMaterial({...newMaterial, lowStockThreshold: Number(e.target.value)})}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block mb-1 font-semibold">Default Storage Node</label>
                    <select
                      value={newMaterial.warehouseId}
                      onChange={e => setNewMaterial({...newMaterial, warehouseId: e.target.value})}
                      className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                    >
                      {warehouses.map(w => (
                        <option key={w.id} value={w.id}>{w.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setIsAddMaterialOpen(false)}
                      className="px-3 py-1.5 rounded-md bg-gray-50 hover:bg-gray-100 font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-semibold"
                    >
                      Commit Asset
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Stock In / Out Adjustment Modal Box */}
          {adjustingMaterial && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-xl max-w-sm w-full p-6 space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900 flex items-center gap-1.5">
                    <ArrowLeftRight className="text-blue-600" size={18} /> In / Out Handover Adjustment
                  </h3>
                  <button 
                    onClick={() => setAdjustingMaterial(null)}
                    className="text-gray-400 hover:text-gray-700 font-semibold"
                  >
                    ✕
                  </button>
                </div>

                <div className="p-3 bg-gray-50 rounded-lg text-xs">
                  <span className="font-mono text-gray-400 uppercase">Selected Item:</span>
                  <div className="font-semibold text-gray-800 mt-0.5">{adjustingMaterial.name}</div>
                  <div className="text-[10px] text-gray-500 mt-1">
                    Current balance: {adjustingMaterial.quantity} {adjustingMaterial.unit}
                  </div>
                </div>

                <form onSubmit={handleAdjustStock} className="space-y-3 text-xs text-gray-700">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setAdjustType("Stock In")}
                      className={`flex-1 py-1 px-3 text-center rounded-lg border font-semibold ${
                        adjustType === "Stock In" 
                          ? "bg-green-50 text-green-700 border-green-500" 
                          : "bg-white border-gray-200"
                      }`}
                    >
                      ✓ Stock In (Restock)
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjustType("Stock Out")}
                      className={`flex-1 py-1 px-3 text-center rounded-lg border font-semibold ${
                        adjustType === "Stock Out" 
                          ? "bg-red-50 text-red-700 border-red-500" 
                          : "bg-white border-gray-200"
                      }`}
                    >
                      ✗ Stock Out (Dispatch)
                    </button>
                  </div>

                  <div>
                    <label className="block mb-1 font-semibold">Quantity Delta ({adjustingMaterial.unit})</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={adjustQty}
                      onChange={e => setAdjustQty(Number(e.target.value))}
                      className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200 font-mono text-sm"
                    />
                  </div>

                  <div>
                    <label className="block mb-1 font-semibold">Purpose Notes / Handover Ref</label>
                    <textarea
                      placeholder="e.g. Dispatched to Kemang site vanity mounting carpentry crews."
                      value={adjustNotes}
                      onChange={e => setAdjustNotes(e.target.value)}
                      className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200 h-16 resize-none"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setAdjustingMaterial(null)}
                      className="px-3 py-1.5 rounded-md bg-gray-50 hover:bg-gray-100 font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white font-semibold"
                    >
                      Adjust Balance
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {subTab === "tools" && (
        <div className="space-y-4" id="tools_panel">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Work Equipment Ledger</h2>
              <p className="text-xs text-gray-500">Assign heavy machinery, drills, finish tools, sprayers to field operators.</p>
            </div>
            <button
              onClick={() => setIsAddToolOpen(true)}
              className="flex items-center gap-1.5 bg-slate-900 text-white rounded-lg px-3 py-1.5 text-xs font-semibold hover:bg-slate-800"
            >
              <Plus size={14} /> Register New Tool
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {tools.map(t => {
              const wh = warehouses.find(w => w.id === t.warehouseId);
              return (
                <div key={t.id} className="bg-white rounded-xl border border-gray-200 p-4 space-y-3 flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="flex justify-between items-start gap-2">
                      <span className="font-semibold text-gray-900 text-sm">{t.name}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        t.status === "Available" 
                          ? "bg-emerald-50 text-emerald-700" 
                          : t.status === "In Repairs"
                            ? "bg-red-50 text-red-700"
                            : "bg-blue-50 text-blue-700"
                      }`}>
                        {t.status}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono text-gray-400">S/N: {t.serialNumber}</div>
                    
                    <div className="flex flex-wrap gap-2 pt-2 text-[10px]">
                      <span className={`px-2 py-0.5 rounded-sm font-semibold ${
                        t.condition === "Excellent" || t.condition === "Good"
                          ? "bg-slate-100 text-slate-800"
                          : "bg-amber-100 text-amber-800"
                      }`}>
                        Condition: {t.condition}
                      </span>
                      <span className="text-gray-500 font-sans">
                        🧭 {wh ? wh.name : "Active field"}
                      </span>
                    </div>
                  </div>

                  {t.assignedToUser ? (
                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-[11px] flex items-center gap-1.5 text-gray-700">
                      <User size={12} className="text-slate-400" />
                      <div>
                        Currently held by: <span className="font-semibold text-slate-900">{t.assignedToUser}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100/50 text-[11px] text-emerald-800 font-semibold italic text-center">
                      Available for deployment
                    </div>
                  )}

                  <div className="pt-2 border-t border-gray-100 flex justify-end">
                    <button
                      onClick={() => {
                        setAllocatingTool(t);
                        setAssigneeName(t.assignedToUser || "");
                        setToolStatus(t.status);
                        setToolCondition(t.condition);
                      }}
                      className="text-xs font-semibold text-gray-700 hover:text-slate-950 flex items-center gap-1"
                    >
                      <Layers size={11} /> Re-assign / Condition
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add New Tool Modal Box */}
          {isAddToolOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-xl max-w-sm w-full p-6 space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900 flex items-center gap-1.5">
                    <Wrench className="text-slate-800" size={18} /> Register New Equipment
                  </h3>
                  <button 
                    onClick={() => setIsAddToolOpen(false)}
                    className="text-gray-400 hover:text-gray-700 font-semibold"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleAddNewTool} className="space-y-3 text-xs text-gray-700">
                  <div>
                    <label className="block mb-1 font-semibold">Equipment Machine Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Makita Cordless Sanding Block MK2"
                      value={newTool.name}
                      onChange={e => setNewTool({...newTool, name: e.target.value})}
                      className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                    />
                  </div>

                  <div>
                    <label className="block mb-1 font-semibold">Serial Code / Asset Number</label>
                    <input
                      type="text"
                      placeholder="e.g. SN-9821-MKT-A"
                      value={newTool.serialNumber}
                      onChange={e => setNewTool({...newTool, serialNumber: e.target.value})}
                      className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200 font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block mb-1 font-semibold">Condition State</label>
                      <select
                        value={newTool.condition}
                        onChange={e => setNewTool({...newTool, condition: e.target.value as ToolCondition})}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                      >
                        <option value="Excellent">Excellent</option>
                        <option value="Good">Good</option>
                        <option value="Needs Maintenance">Needs Maintenance</option>
                        <option value="Broken">Broken</option>
                      </select>
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold">Status state</label>
                      <select
                        value={newTool.status}
                        onChange={e => setNewTool({...newTool, status: e.target.value as ToolStatus})}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                      >
                        <option value="Available">Available</option>
                        <option value="Assigned">Assigned</option>
                        <option value="In Repairs">In Repairs</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block mb-1 font-semibold">Location Storage Facility</label>
                    <select
                      value={newTool.warehouseId}
                      onChange={e => setNewTool({...newTool, warehouseId: e.target.value})}
                      className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                    >
                      {warehouses.map(w => (
                        <option key={w.id} value={w.id}>{w.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setIsAddToolOpen(false)}
                      className="px-3 py-1.5 rounded-md bg-gray-50 hover:bg-gray-100 font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-semibold"
                    >
                      Register Asset
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Allocation Re-assignment Modal Box */}
          {allocatingTool && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-xl max-w-sm w-full p-6 space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900 flex items-center gap-1.5">
                    <Layers className="text-slate-850" size={18} /> Re-assign & Update Tool Status
                  </h3>
                  <button 
                    onClick={() => setAllocatingTool(null)}
                    className="text-gray-400 hover:text-gray-700 font-semibold"
                  >
                    ✕
                  </button>
                </div>

                <div className="p-3 bg-gray-50 rounded-lg text-xs font-sans">
                  <div className="text-gray-400">Selected Machinery:</div>
                  <div className="font-semibold text-gray-800 mt-0.5">{allocatingTool.name}</div>
                </div>

                <form onSubmit={handleUpdateToolAllocation} className="space-y-3 text-xs text-gray-700">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block mb-1 font-semibold">Active Status</label>
                      <select
                        value={toolStatus}
                        onChange={e => setToolStatus(e.target.value as ToolStatus)}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                      >
                        <option value="Available">Available</option>
                        <option value="Assigned">Assigned Hold</option>
                        <option value="In Repairs">sent to Repair Shop</option>
                      </select>
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold">Condition State</label>
                      <select
                        value={toolCondition}
                        onChange={e => setToolCondition(e.target.value as ToolCondition)}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                      >
                        <option value="Excellent">Excellent</option>
                        <option value="Good">Good</option>
                        <option value="Needs Maintenance">Needs Maintenance</option>
                        <option value="Broken">Broken</option>
                      </select>
                    </div>
                  </div>

                  {toolStatus === "Assigned" && (
                    <div>
                      <label className="block mb-1 font-semibold">Assignee Operator Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Rian (Sanding crew / finishing)"
                        value={assigneeName}
                        onChange={e => setAssigneeName(e.target.value)}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                      />
                    </div>
                  )}

                  <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setAllocatingTool(null)}
                      className="px-3 py-1.5 rounded-md bg-gray-50 hover:bg-gray-100 font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-semibold"
                    >
                      Update Asset Sync
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {subTab === "bast" && (
        <div className="space-y-6" id="bast_dashboard">
          <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-200">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-1.5">
                <FileSignature size={18} className="text-indigo-600" />
                Berita Acara Serah Terima (BAST) Handovers
              </h2>
              <p className="text-xs text-gray-500">Produce robust digital handover certificates between NULIMID PM and Clients.</p>
            </div>
            <button
              onClick={() => setIsDraftBastOpen(true)}
              className="flex items-center gap-1 bg-slate-900 text-white rounded-lg px-3 py-1.5 text-xs font-semibold hover:bg-slate-800"
            >
              <Plus size={14} /> Draft Handover Certificate BAST
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: List Handovers */}
            <div className="lg:col-span-1 bg-white p-4 rounded-xl border border-gray-200 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">BAST Register List</h3>
              
              <div className="flex flex-col gap-2">
                {bastDocuments.length === 0 ? (
                  <div className="text-center p-8 text-gray-400 text-xs">No certificates generated.</div>
                ) : bastDocuments.map(doc => {
                  const isApproved = doc.status === "Fully Approved";
                  const isSignedByPm = doc.status === "Signed By PM";
                  return (
                    <button
                      key={doc.id}
                      onClick={() => {
                        setSelectedBast(doc);
                        setPmSigName(doc.signatureFirstParty || "");
                        setClientSigName(doc.signatureSecondParty || "");
                      }}
                      className={`text-left p-3.5 rounded-xl border transition-all flex flex-col justify-between ${
                        selectedBast?.id === doc.id
                          ? "bg-slate-50 border-slate-900 border-2"
                          : "bg-white hover:bg-gray-50 border-gray-200"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex justify-between items-start gap-1">
                          <span className="font-semibold text-xs text-gray-900 truncate max-w-[140px]">{doc.projectName}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            isApproved 
                              ? "bg-green-50 text-green-700" 
                              : isSignedByPm
                                ? "bg-indigo-50 text-indigo-700"
                                : "bg-gray-100 text-gray-700"
                          }`}>
                            {doc.status}
                          </span>
                        </div>
                        <div className="text-[10px] text-gray-400 font-mono">{doc.documentNumber}</div>
                        <div className="text-[11px] text-gray-600 truncate mt-2">{doc.scopeOfWorkHandover}</div>
                      </div>

                      <div className="mt-3 flex justify-between items-center text-[10px] text-gray-400 border-t border-gray-100 pt-2 font-mono">
                        <span className="flex items-center gap-1">
                          <Calendar size={10} /> {doc.handoverDate}
                        </span>
                        <span>{isApproved ? "✓ Complete Handover" : "⏳ Pending Signatures"}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Visual Hands-on Interactive BAST Reviewer / Signer */}
            <div className="lg:col-span-2">
              {selectedBast ? (
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
                  {/* Top Header info */}
                  <div className="bg-slate-900 p-6 text-white flex justify-between items-center">
                    <div>
                      <div className="text-[10px] font-mono tracking-widest uppercase opacity-70">Handover Document ID Certificate</div>
                      <h3 className="font-bold font-sans text-md mt-1">{selectedBast.documentNumber}</h3>
                    </div>
                    <span className="bg-white/10 px-3 py-1.5 rounded-lg text-xs font-mono font-bold text-white">
                      Status: {selectedBast.status}
                    </span>
                  </div>

                  {/* Document Body simulating official Indonesian Berita Acara paper form */}
                  <div className="p-8 space-y-6 text-xs text-gray-800 leading-relaxed font-sans max-w-2xl mx-auto">
                    <div className="text-center space-y-1">
                      <h2 className="text-lg font-bold uppercase tracking-wide text-gray-950">BERITA ACARA SERAH TERIMA PEKERJAAN</h2>
                      <p className="text-[11px] text-gray-500 font-mono">Reference: {selectedBast.documentNumber}</p>
                    </div>

                    <p className="mt-4">
                      Pada hari ini, tanggal <span className="font-semibold">{selectedBast.handoverDate}</span>, kami yang bertandatangan di bawah ini sepakat melaksanakan Berita Acara Serah Terima (BAST) berkenaan dengan penyelesaian progres di lapangan:
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-150">
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-bold text-indigo-700 uppercase">PIHAK PERTAMA (PELAKSANA PROYEK)</div>
                        <div>Name: <span className="font-semibold">{selectedBast.firstPartyName}</span></div>
                        <div>Role: <span className="font-mono">{selectedBast.firstPartyRole}</span></div>
                        <div className="text-gray-400 text-[10px]">Representing: NULIMID Broder Projects</div>
                      </div>
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-bold text-indigo-700 uppercase">PIHAK KEDUA (PEMBERI OPERASIONAL)</div>
                        <div>Name: <span className="font-semibold">{selectedBast.secondPartyName}</span></div>
                        <div>Role: <span className="font-mono">{selectedBast.secondPartyRole}</span></div>
                        <div className="text-gray-400 text-[10px]">Representing: Project Owner / Client</div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="font-semibold text-gray-900 border-b border-gray-100 pb-1 flex items-center gap-1">
                        <Layers size={13} /> Ruang Lingkup Serah Terima Pekerjaan (Scope Checklist)
                      </div>
                      <div className="p-3 bg-gray-50/50 rounded-lg border border-gray-200">
                        {selectedBast.scopeOfWorkHandover}
                      </div>
                    </div>

                    {selectedBast.notes && (
                      <div className="space-y-1">
                        <div className="font-semibold text-gray-500">Catatan Khusus Lapangan:</div>
                        <div className="text-gray-600 text-[10px] italic">{selectedBast.notes}</div>
                      </div>
                    )}

                    <p>
                      Mulai ditandatanganinya Berita Acara ini, maka seluruh kepemilikan material / modul terpasang telah diserahkan bersyarat kepada Pihak Kedua. Seluruh pengerjaan dinyatakan selesai sesuai standar visual yang disetujui.
                    </p>

                    {/* Signature digital panel */}
                    <div className="grid grid-cols-2 gap-8 border-t border-gray-200 pt-8 mt-12 bg-indigo-50/20 p-4 rounded-xl border border-indigo-100/40">
                      {/* PM Side */}
                      <div className="flex flex-col items-center space-y-2 text-center">
                        <span className="font-semibold text-[10px] text-gray-500">PIHAK PERTAMA</span>
                        <div className="h-16 flex items-center justify-center border-b border-dashed border-gray-300 w-full">
                          {selectedBast.signatureFirstParty ? (
                            <span className="font-mono font-bold text-sm tracking-wider text-indigo-800 rotate-[-4deg] bg-indigo-50 px-3 py-1 rounded-sm border border-indigo-200">
                              ✒︎ {selectedBast.signatureFirstParty}
                            </span>
                          ) : (
                            <div className="space-y-2 w-full">
                              <input
                                type="text"
                                placeholder="Initials PM signature"
                                value={pmSigName}
                                onChange={e => setPmSigName(e.target.value)}
                                className="w-full bg-white px-2 py-1 text-center text-[10px] rounded-md border border-gray-200"
                              />
                              <button
                                onClick={() => handleSignBast("PM")}
                                className="text-[9px] font-bold bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1 rounded-sm shadow-xs"
                              >
                                Sign as PM
                              </button>
                            </div>
                          )}
                        </div>
                        <span className="text-[11px] font-semibold text-gray-800">{selectedBast.firstPartyName}</span>
                        <span className="text-[9px] text-gray-400">{selectedBast.firstPartyRole}</span>
                      </div>

                      {/* Client Side */}
                      <div className="flex flex-col items-center space-y-2 text-center">
                        <span className="font-semibold text-[10px] text-gray-500">PIHAK KEDUA</span>
                        <div className="h-16 flex items-center justify-center border-b border-dashed border-gray-300 w-full">
                          {selectedBast.signatureSecondParty ? (
                            <span className="font-mono font-bold text-sm tracking-wider text-emerald-800 rotate-[4deg] bg-emerald-50 px-3 py-1 rounded-sm border border-emerald-200">
                              ✒︎ {selectedBast.signatureSecondParty}
                            </span>
                          ) : (
                            <div className="space-y-2 w-full">
                              <input
                                type="text"
                                placeholder="Owner signature verification name"
                                value={clientSigName}
                                onChange={e => setClientSigName(e.target.value)}
                                className="w-full bg-white px-2 py-1 text-center text-[10px] rounded-md border border-gray-200"
                              />
                              <button
                                onClick={() => handleSignBast("Client")}
                                className="text-[9px] font-bold bg-green-600 hover:bg-green-500 text-white px-2.5 py-1 rounded-sm shadow-xs"
                              >
                                Sign as Client / Owner
                              </button>
                            </div>
                          )}
                        </div>
                        <span className="text-[11px] font-semibold text-gray-800">{selectedBast.secondPartyName}</span>
                        <span className="text-[9px] text-gray-400">{selectedBast.secondPartyRole}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400 text-sm space-y-2 flex flex-col items-center justify-center">
                  <FileText size={32} className="text-gray-300" />
                  <div>Select a handover document sheet from the registered list on the left to review scope, add signatures, or print certificates.</div>
                </div>
              )}
            </div>
          </div>

          {/* Draft BAST Modal Box */}
          {isDraftBastOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-xl max-w-md w-full p-6 space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900 flex items-center gap-1.5">
                    <FileSignature className="text-indigo-600" size={18} /> Draft Handover Certificate BAST
                  </h3>
                  <button 
                    onClick={() => setIsDraftBastOpen(false)}
                    className="text-gray-400 hover:text-gray-700 font-semibold"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleDraftBast} className="space-y-3 text-xs text-gray-700">
                  <div>
                    <label className="block mb-1 font-semibold">Associate Workspace Project</label>
                    <select
                      value={newBast.projectId}
                      onChange={e => setNewBast({...newBast, projectId: e.target.value})}
                      className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                    >
                      {projects.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block mb-1 font-semibold">Document Reference Number</label>
                    <input
                      type="text"
                      placeholder="e.g. 051/BAST/NULIMID/VI/2026"
                      value={newBast.documentNumber}
                      onChange={e => setNewBast({...newBast, documentNumber: e.target.value})}
                      className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200 font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block mb-1 font-semibold">First Party Name (PM)</label>
                      <input
                        type="text"
                        value={newBast.firstPartyName}
                        onChange={e => setNewBast({...newBast, firstPartyName: e.target.value})}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold">First Party Role</label>
                      <input
                        type="text"
                        value={newBast.firstPartyRole}
                        onChange={e => setNewBast({...newBast, firstPartyRole: e.target.value})}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block mb-1 font-semibold">Second Party Name (Owner)</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Amanda Wijaya"
                        value={newBast.secondPartyName}
                        onChange={e => setNewBast({...newBast, secondPartyName: e.target.value})}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold">Second Party Role</label>
                      <input
                        type="text"
                        placeholder="Client / Owner representative"
                        value={newBast.secondPartyRole}
                        onChange={e => setNewBast({...newBast, secondPartyRole: e.target.value})}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block mb-1 font-semibold">Scope of Work Handover Description</label>
                    <textarea
                      required
                      placeholder="e.g. Serah terima pemasangan custom teak wood kitchen cabinetry, vanity di kamar mandi master bed, dan deep interior cleaning."
                      value={newBast.scopeOfWorkHandover}
                      onChange={e => setNewBast({...newBast, scopeOfWorkHandover: e.target.value})}
                      className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200 h-20 resize-none"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setIsDraftBastOpen(false)}
                      className="px-3 py-1.5 rounded-md bg-gray-50 hover:bg-gray-100 font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-semibold"
                    >
                      Draft BAST Certificate
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {subTab === "logs" && (
        <div className="space-y-4" id="logs_panel">
          <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-200">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Logistics History Journal</h2>
              <p className="text-xs text-gray-500">Detailed digital trail of material entry/delivery, stock logs, and machinery checkouts.</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs font-mono uppercase tracking-wider border-b border-gray-200">
                  <th className="p-3 pl-4">Timestamp</th>
                  <th className="p-3">Asset Type</th>
                  <th className="p-3">Reference Item</th>
                  <th className="p-3">Action Type</th>
                  <th className="p-3">Quantity Delta</th>
                  <th className="p-3">Notes</th>
                  <th className="p-3 text-right pr-4">Recorder</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {inventoryLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center p-8 text-gray-400">
                      No logs collected in this session.
                    </td>
                  </tr>
                ) : inventoryLogs.map(log => {
                  const isStockIn = log.type === "Stock In";
                  const isStockOut = log.type === "Stock Out";
                  const isTransfer = log.type === "Transfer";
                  
                  return (
                    <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                      <td className="p-3 pl-4 font-mono text-gray-400">
                        {new Date(log.timestamp).toLocaleString("id-ID")}
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-md font-mono text-[9px] font-semibold uppercase ${
                          log.itemType === "material" ? "bg-stone-150 text-stone-700" : "bg-neutral-150 text-neutral-800"
                        }`}>
                          {log.itemType}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-gray-900">{log.itemName}</div>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-sm text-[10px] uppercase font-bold tracking-tight ${
                          isStockIn 
                            ? "bg-emerald-50 text-emerald-700" 
                            : isStockOut 
                              ? "bg-rose-50 text-rose-700"
                              : isTransfer
                                ? "bg-amber-50 text-amber-700"
                                : "bg-gray-50 text-gray-700"
                        }`}>
                          {log.type}
                        </span>
                      </td>
                      <td className="p-3 font-mono font-bold">
                        {isStockIn ? "+" : isStockOut ? "-" : ""} {log.quantity}
                      </td>
                      <td className="p-3 text-gray-500 max-w-xs truncate">
                        {log.notes || "-"}
                      </td>
                      <td className="p-3 text-right pr-4 font-semibold text-gray-700">
                        {log.recordedBy}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
