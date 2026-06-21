import React, { useState } from "react";
import { 
  DollarSign, 
  Calculator, 
  TrendingUp, 
  FileSpreadsheet, 
  Plus, 
  Trash2, 
  Percent, 
  Briefcase, 
  ArrowUpRight, 
  ArrowDownRight, 
  Scale, 
  Layers
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { 
  Project, 
  UserRole,
  FinancialTransaction, 
  RabItem, 
  AhsAnalysis, 
  FinancialCategory,
  RabCategory,
  AhsComponentType
} from "../types";

interface KeuanganRABProps {
  projects: Project[];
  activeRole: UserRole;
  financialTransactions: FinancialTransaction[];
  rabItems: RabItem[];
  ahsAnalyses: AhsAnalysis[];
  onRefresh: () => void;
}

const COLORS = ["#0F172A", "#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899"];

export function KeuanganRAB({
  projects,
  activeRole,
  financialTransactions,
  rabItems,
  ahsAnalyses,
  onRefresh
}: KeuanganRABProps) {
  const [financeTab, setFinanceTab] = useState<"ledger" | "rab" | "ahs">("ledger");
  const [selectedProjectId, setSelectedProjectId] = useState<string>("all");

  // Ledger transaction form state
  const [isAddTxOpen, setIsAddTxOpen] = useState(false);
  const [newTx, setNewTx] = useState({
    projectId: projects[0]?.id || "proj_1",
    type: "Expense" as "Income" | "Expense",
    amount: 0,
    category: "Material Sourcing" as FinancialCategory,
    date: new Date().toISOString().split("T")[0],
    referenceInvoice: "",
    description: "",
  });

  // RAB budgeting item form state
  const [isAddRabOpen, setIsAddRabOpen] = useState(false);
  const [newRab, setNewRab] = useState({
    projectId: projects[0]?.id || "proj_1",
    category: "Woodwork Fabrication" as RabCategory,
    itemName: "",
    volume: 1,
    unit: "m2",
    unitPrice: 0,
    ahsAnalysisId: "",
  });

  // AHS coefficient assembly form state
  const [isAhsBuilderOpen, setIsAhsBuilderOpen] = useState(false);
  const [ahsWorkName, setAhsWorkName] = useState("");
  const [ahsUnitOutput, setAhsUnitOutput] = useState("m2");
  const [ahsOverheadPercentage, setAhsOverheadPercentage] = useState(10);
  
  // Custom temp component stack for AHS builder
  const [ahsComponentsList, setAhsComponentsList] = useState<{
    type: AhsComponentType;
    name: string;
    coefficient: number;
    price: number;
  }[]>([]);
  const [tempComp, setTempComp] = useState({
    type: "Material" as AhsComponentType,
    name: "",
    coefficient: 1,
    price: 0
  });

  // Dynamic values computes
  const filteredTxs = financialTransactions.filter(t => selectedProjectId === "all" || t.projectId === selectedProjectId);
  const filteredRabs = rabItems.filter(r => selectedProjectId === "all" || r.projectId === selectedProjectId);

  const totalIncomes = filteredTxs.filter(t => t.type === "Income").reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = filteredTxs.filter(t => t.type === "Expense").reduce((sum, t) => sum + t.amount, 0);
  const absoluteBalance = totalIncomes - totalExpenses;

  // Pie chart aggregation
  const categoryTotals = filteredTxs.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(categoryTotals).map(([name, value]) => ({ name, value }));

  // Recharts financial bar compilation
  const monthlyFlowData = [
    { name: "Total Contract Value", Amount: projects.reduce((sum, p) => sum + (selectedProjectId === "all" || p.id === selectedProjectId ? p.totalBudget : 0), 0) },
    { name: "Total Budget Spent", Amount: projects.reduce((sum, p) => sum + (selectedProjectId === "all" || p.id === selectedProjectId ? p.spentBudget : 0), 0) },
    { name: "Logged Income", Amount: totalIncomes },
    { name: "Logged Expense", Amount: totalExpenses }
  ];

  // Forms Actions
  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    const selProj = projects.find(p => p.id === newTx.projectId);
    const projectName = selProj ? selProj.name : "NULIMID Project";

    try {
      const response = await fetch("/api/financials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newTx,
          projectName,
          recordedBy: `Admin (${activeRole})`
        })
      });
      if (response.ok) {
        setIsAddTxOpen(false);
        setNewTx({
          projectId: projects[0]?.id || "proj_1",
          type: "Expense",
          amount: 0,
          category: "Material Sourcing",
          date: new Date().toISOString().split("T")[0],
          referenceInvoice: "",
          description: ""
        });
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddRabItem = async (e: React.FormEvent) => {
    e.preventDefault();
    let priceToUse = newRab.unitPrice;
    
    // If bound to AHS, take AHS calculated cost automatically
    if (newRab.ahsAnalysisId) {
      const boundAhs = ahsAnalyses.find(a => a.id === newRab.ahsAnalysisId);
      if (boundAhs) {
        priceToUse = boundAhs.totalUnitPrice;
      }
    }

    try {
      const response = await fetch("/api/rab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newRab,
          unitPrice: priceToUse
        })
      });
      if (response.ok) {
        setIsAddRabOpen(false);
        setNewRab({
          projectId: projects[0]?.id || "proj_1",
          category: "Woodwork Fabrication",
          itemName: "",
          volume: 1,
          unit: "m2",
          unitPrice: 0,
          ahsAnalysisId: ""
        });
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteRabItem = async (id: string) => {
    try {
      const response = await fetch(`/api/rab/${id}`, { method: "DELETE" });
      if (response.ok) {
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Temp buffer add component for AHS constructor
  const handleAddTempComponent = () => {
    if (!tempComp.name || tempComp.price <= 0) return;
    setAhsComponentsList([...ahsComponentsList, { ...tempComp }]);
    setTempComp({
      type: "Material",
      name: "",
      coefficient: 1,
      price: 0
    });
  };

  const handleRemoveTempComponent = (idx: number) => {
    setAhsComponentsList(ahsComponentsList.filter((_, i) => i !== idx));
  };

  const handleCommitAhsModel = async () => {
    if (!ahsWorkName || ahsComponentsList.length === 0) return;
    
    // Math components total
    const sumComponents = ahsComponentsList.reduce((sum, c) => sum + (c.coefficient * c.price), 0);
    const overheadVal = sumComponents * (ahsOverheadPercentage / 100);
    const finalPrice = Math.round(sumComponents + overheadVal);

    const preparedComponents = ahsComponentsList.map(c => ({
      ...c,
      total: Math.round(c.coefficient * c.price)
    }));

    const payload = {
      workName: ahsWorkName,
      unitOutput: ahsUnitOutput,
      components: preparedComponents,
      overheadPercentage: ahsOverheadPercentage,
      totalUnitPrice: finalPrice
    };

    try {
      const response = await fetch("/api/ahs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (response.ok) {
        setIsAhsBuilderOpen(false);
        setAhsWorkName("");
        setAhsComponentsList([]);
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6" id="keuangan_module_wrapper">
      {/* Title block with Swiss style spacing */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 font-sans">
            Finance, RAB Estimators & pricing analysis
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Track down-payments, carpenter salaries, lumber purchases, and construct Indonesian standard AHSP coefficient models.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="bg-white hover:bg-gray-50 border border-gray-200 rounded-xl text-xs py-1.5 px-3 focus:outline-hidden text-gray-700 font-semibold cursor-pointer"
          >
            <option value="all">All Projects Combined</option>
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <button 
            onClick={onRefresh}
            className="flex items-center gap-2 text-xs font-semibold text-gray-600 bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-lg border border-gray-200 transition-colors"
          >
            Sync Records
          </button>
        </div>
      </div>

      {financeTab === "ledger" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Dashboard balance cards */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200 flex items-center justify-between shadow-xs">
            <div className="space-y-1">
              <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Project Cash Inflow (Paid DP)</div>
              <div className="text-xl font-mono font-bold text-emerald-600">Rp {totalIncomes.toLocaleString("id-ID")}</div>
            </div>
            <div className="p-3.5 bg-emerald-50 rounded-xl text-emerald-600">
              <ArrowUpRight size={20} />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-200 flex items-center justify-between shadow-xs">
            <div className="space-y-1">
              <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Operational Expenditures</div>
              <div className="text-xl font-mono font-bold text-rose-500">Rp {totalExpenses.toLocaleString("id-ID")}</div>
            </div>
            <div className="p-3.5 bg-rose-50 rounded-xl text-rose-500">
              <ArrowDownRight size={20} />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-200 flex items-center justify-between shadow-xs">
            <div className="space-y-1">
              <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Liquid Net Profit</div>
              <div className="text-xl font-mono font-bold text-slate-800">Rp {absoluteBalance.toLocaleString("id-ID")}</div>
            </div>
            <div className="p-3.5 bg-slate-50 border border-gray-100 rounded-xl text-slate-600">
              <DollarSign size={20} />
            </div>
          </div>
        </div>
      )}

      {/* Sub tabs navigation */}
      <div className="flex items-center border-b border-gray-200 gap-1 overflow-x-auto">
        <button
          onClick={() => setFinanceTab("ledger")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-all shrink-0 ${
            financeTab === "ledger" 
              ? "border-gray-900 text-gray-900 font-semibold" 
              : "border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300"
          }`}
        >
          <TrendingUp size={16} />
          Accounting Ledger Book
        </button>
        <button
          onClick={() => setFinanceTab("rab")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-all shrink-0 ${
            financeTab === "rab" 
              ? "border-gray-900 text-gray-900 font-semibold" 
              : "border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300"
          }`}
        >
          <FileSpreadsheet size={16} />
          RAB Budgeting Calculator ({filteredRabs.length} Lines)
        </button>
        <button
          onClick={() => setFinanceTab("ahs")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-all shrink-0 ${
            financeTab === "ahs" 
              ? "border-gray-900 text-gray-900 font-semibold" 
              : "border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300"
          }`}
        >
          <Calculator size={16} />
          Coefficient Analisa Harga Satuan (AHSP)
        </button>
      </div>

      {financeTab === "ledger" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="ledger_book_tab">
          {/* Left 2 Columns: Transactions Table list */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-md font-bold text-gray-900">Chronological Transactions</h3>
                <p className="text-xs text-gray-400">All registered material purchases, labor payment files, or contractor payouts.</p>
              </div>
              <button
                onClick={() => setIsAddTxOpen(true)}
                className="flex items-center gap-1 bg-slate-900 text-white rounded-lg px-3 py-1.5 text-xs font-semibold hover:bg-slate-800"
              >
                <Plus size={14} /> Add Transaction
              </button>
            </div>

            {/* List Table */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-xs font-mono uppercase tracking-wider border-b border-gray-200">
                    <th className="p-3 pl-4">Date / Source</th>
                    <th className="p-3">Reference/Category</th>
                    <th className="p-3">Purpose Description</th>
                    <th className="p-3 text-right pr-4">Amount (Rp)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs">
                  {filteredTxs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-center p-8 text-gray-400 text-xs">
                        No transactions found for chosen filters.
                      </td>
                    </tr>
                  ) : filteredTxs.map(tx => (
                    <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                      <td className="p-3 pl-4">
                        <div className="font-semibold text-gray-900">{tx.date}</div>
                        <div className="text-[10px] text-gray-400 mt-1 max-w-[150px] truncate">{tx.projectName}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-mono text-gray-700 font-semibold">{tx.referenceInvoice}</div>
                        <span className="inline-block mt-1 px-1.5 py-0.5 rounded-sm text-[9px] bg-slate-100 text-slate-700">
                          {tx.category}
                        </span>
                      </td>
                      <td className="p-3 text-gray-500 max-w-xs truncate">
                        {tx.description}
                        <div className="text-[9px] text-gray-400 font-mono mt-0.5">Recorded by: {tx.recordedBy}</div>
                      </td>
                      <td className={`p-3 text-right pr-4 font-bold font-mono text-sm ${
                        tx.type === "Income" ? "text-emerald-600" : "text-rose-500"
                      }`}>
                        {tx.type === "Income" ? "+" : "-"} {tx.amount.toLocaleString("id-ID")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Column: gorgeous financial graphics */}
          <div className="lg:col-span-1 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Ledger Visual Insights</h3>
            
            <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-4">
              <div className="text-xs font-semibold text-gray-700">Operational Breakdown of Funds</div>
              
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyFlowData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 8 }} />
                    <Tooltip formatter={(value) => `Rp ${Number(value).toLocaleString()}`} />
                    <Bar dataKey="Amount" fill="#0F172A" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-4">
              <div className="text-xs font-semibold text-gray-700">Disbursement Category Shares</div>
              {pieData.length > 0 ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="h-40 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={30}
                          outerRadius={50}
                          fill="#8884d8"
                          paddingAngle={2}
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(val) => `Rp ${Number(val).toLocaleString()}`} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[9px] w-full mt-2 font-mono">
                    {pieData.map((item, index) => (
                      <div key={item.name} className="flex items-center gap-1.5 truncate">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                        <span className="text-gray-600 truncate">{item.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center text-[10px] text-gray-400 p-8">No records to plot.</div>
              )}
            </div>
          </div>

          {/* Add Ledger Transaction Modal Box */}
          {isAddTxOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-xl max-w-sm w-full p-6 space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900 flex items-center gap-1.5">
                    <TrendingUp className="text-slate-800" size={18} /> Add Financial Block Entry
                  </h3>
                  <button 
                    onClick={() => setIsAddTxOpen(false)}
                    className="text-gray-400 hover:text-gray-700 font-semibold"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleAddTransaction} className="space-y-3 text-xs text-gray-700">
                  <div>
                    <label className="block mb-1 font-semibold">Associate Workspace Project</label>
                    <select
                      value={newTx.projectId}
                      onChange={e => setNewTx({...newTx, projectId: e.target.value})}
                      className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                    >
                      {projects.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setNewTx({...newTx, type: "Expense"})}
                      className={`flex-1 py-1.5 px-3 rounded-lg border font-semibold text-center ${
                        newTx.type === "Expense" 
                          ? "bg-rose-50 text-rose-700 border-rose-500" 
                          : "bg-white border-gray-200"
                      }`}
                    >
                      Expense (Out)
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewTx({...newTx, type: "Income"})}
                      className={`flex-1 py-1.5 px-3 rounded-lg border font-semibold text-center ${
                        newTx.type === "Income" 
                          ? "bg-emerald-50 text-emerald-700 border-emerald-500" 
                          : "bg-white border-gray-200"
                      }`}
                    >
                      Income (Inbound)
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block mb-1 font-semibold">Sum Amount (IDR)</label>
                      <input
                        type="number"
                        required
                        min="1"
                        placeholder="e.g. 1500000"
                        value={newTx.amount === 0 ? "" : newTx.amount}
                        onChange={e => setNewTx({...newTx, amount: Number(e.target.value)})}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold">Funds Category</label>
                      <select
                        value={newTx.category}
                        onChange={e => setNewTx({...newTx, category: e.target.value as FinancialCategory})}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                      >
                        <option value="Down-payment (DP)">Down-payment (DP)</option>
                        <option value="Progress Payment">Progress Payment</option>
                        <option value="Material Sourcing">Material Sourcing</option>
                        <option value="Labor Wages">Labor Wages</option>
                        <option value="Subcontractor Fee">Subcontractor Fee</option>
                        <option value="Equipment Rental">Equipment Rental</option>
                        <option value="Tax/Administrative">Tax / Administrative</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block mb-1 font-semibold">Invoice Referrals</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. INV-2026-X9"
                        value={newTx.referenceInvoice}
                        onChange={e => setNewTx({...newTx, referenceInvoice: e.target.value})}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold">Execution Date</label>
                      <input
                        type="date"
                        required
                        value={newTx.date}
                        onChange={e => setNewTx({...newTx, date: e.target.value})}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block mb-1 font-semibold">Brief Purpose description</label>
                    <textarea
                      required
                      placeholder="Identify payee, materials details, or specific carpenter crews..."
                      value={newTx.description}
                      onChange={e => setNewTx({...newTx, description: e.target.value})}
                      className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200 h-16 resize-none"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setIsAddTxOpen(false)}
                      className="px-3 py-1.5 rounded-md bg-gray-50 hover:bg-gray-100 font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-semibold"
                    >
                      Commit Record
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {financeTab === "rab" && (
        <div className="space-y-4" id="rab_tab">
          <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-200">
            <div>
              <h2 className="text-lg font-semibold text-gray-950 flex items-center gap-1.5">
                <FileSpreadsheet size={18} className="text-blue-600" />
                Rencana Anggaran Biaya (RAB) Sheet
              </h2>
              <p className="text-xs text-gray-500">Estimate project contract pricing, volume requirements, and aggregate overall line item outputs.</p>
            </div>
            <button
              onClick={() => setIsAddRabOpen(true)}
              className="flex items-center gap-1 bg-slate-900 text-white rounded-lg px-3 py-1.5 text-xs font-semibold hover:bg-slate-800"
            >
              <Plus size={14} /> Add Cost Item Line
            </button>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs font-mono uppercase tracking-wider border-b border-gray-200">
                  <th className="p-3 pl-4">Category Section</th>
                  <th className="p-3">Item Designation</th>
                  <th className="p-3">Volume</th>
                  <th className="p-3">Unit Price (IDR)</th>
                  <th className="p-3">Total Cost (IDR)</th>
                  <th className="p-3 text-right pr-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {filteredRabs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center p-8 text-gray-400">
                      No RAB items plotted. Create custom estimators to budget furniture layout costs.
                    </td>
                  </tr>
                ) : (
                  <>
                    {filteredRabs.map(item => {
                      const ahs = ahsAnalyses.find(a => a.id === item.ahsAnalysisId);
                      return (
                        <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                          <td className="p-3 pl-4">
                            <span className="px-2 py-0.5 rounded-sm font-semibold bg-blue-50 text-blue-700 text-[10px]">
                              {item.category}
                            </span>
                          </td>
                          <td className="p-3">
                            <div className="font-semibold text-gray-900">{item.itemName}</div>
                            {ahs && (
                              <div className="text-[9px] text-gray-400 mt-0.5 flex items-center gap-1 font-mono">
                                <Calculator size={9} /> Bound to AHS: {ahs.workName}
                              </div>
                            )}
                          </td>
                          <td className="p-3 font-mono">
                            {item.volume} {item.unit}
                          </td>
                          <td className="p-3 font-mono">
                            {item.unitPrice.toLocaleString("id-ID")}
                          </td>
                          <td className="p-3 font-mono font-bold text-slate-800">
                            {item.totalPrice.toLocaleString("id-ID")}
                          </td>
                          <td className="p-3 text-right pr-4">
                            <button
                              onClick={() => handleDeleteRabItem(item.id)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-sm"
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {/* Sum Header Row */}
                    <tr className="bg-gray-50 font-bold border-t border-gray-200">
                      <td colSpan={4} className="p-4 pl-4 text-right text-gray-700 font-sans uppercase text-xs">
                        Aggregate RAB Cumulative:
                      </td>
                      <td colSpan={2} className="p-4 pl-3 font-mono text-slate-900 text-md">
                        Rp {filteredRabs.reduce((sum, item) => sum + item.totalPrice, 0).toLocaleString("id-ID")}
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>

          {/* Add RAB Line Item Modal Box */}
          {isAddRabOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-xl max-w-sm w-full p-6 space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900 flex items-center gap-1.5">
                    <FileSpreadsheet className="text-blue-600" size={18} /> Add Price Item Line
                  </h3>
                  <button 
                    onClick={() => setIsAddRabOpen(false)}
                    className="text-gray-400 hover:text-gray-700 font-semibold"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleAddRabItem} className="space-y-3 text-xs text-gray-700">
                  <div>
                    <label className="block mb-1 font-semibold">Associate Workspace Project</label>
                    <select
                      value={newRab.projectId}
                      onChange={e => setNewRab({...newRab, projectId: e.target.value})}
                      className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                    >
                      {projects.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block mb-1 font-semibold">Budget Category Grouping</label>
                    <select
                      value={newRab.category}
                      onChange={e => setNewRab({...newRab, category: e.target.value as RabCategory})}
                      className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                    >
                      <option value="Preparations & Demolition">Preparations & Demolition</option>
                      <option value="Woodwork Fabrication">Woodwork Fabrication</option>
                      <option value="Finishing Works">Finishing Works</option>
                      <option value="Electrical & MEP">Electrical & MEP</option>
                      <option value="Site Finishing & Handover">Site Finishing & Handover</option>
                    </select>
                  </div>

                  <div>
                    <label className="block mb-1 font-semibold">Work Item Designation</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Pembuatan Meja Vanity Kustom Kamar Mandi"
                      value={newRab.itemName}
                      onChange={e => setNewRab({...newRab, itemName: e.target.value})}
                      className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block mb-1 font-semibold">Required Volume</label>
                      <input
                        type="number"
                        required
                        min="0.1"
                        step="0.1"
                        value={newRab.volume}
                        onChange={e => setNewRab({...newRab, volume: Number(e.target.value)})}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold">Physical Unit</label>
                      <input
                        type="text"
                        required
                        placeholder="m2 / Lot / pcs"
                        value={newRab.unit}
                        onChange={e => setNewRab({...newRab, unit: e.target.value})}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                      />
                    </div>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-1.5">
                    <span className="font-semibold text-[10px] text-gray-500 block">BIND TO UNIT PRICE ANALYSIS AHS (Optional)</span>
                    <select
                      value={newRab.ahsAnalysisId}
                      onChange={e => {
                        const sel = e.target.value;
                        setNewRab({...newRab, ahsAnalysisId: sel});
                      }}
                      className="w-full bg-white px-3 py-1 rounded-md border border-gray-200 text-xs"
                    >
                      <option value="">-- No bind, specify custom unit price below --</option>
                      {ahsAnalyses.map(a => (
                        <option key={a.id} value={a.id}>{a.workName} (Rp {a.totalUnitPrice.toLocaleString()})</option>
                      ))}
                    </select>
                  </div>

                  {!newRab.ahsAnalysisId && (
                    <div>
                      <label className="block mb-1 font-semibold">Unit Price per Volume item (Rp)</label>
                      <input
                        type="number"
                        required
                        placeholder="e.g. 2500000"
                        value={newRab.unitPrice === 0 ? "" : newRab.unitPrice}
                        onChange={e => setNewRab({...newRab, unitPrice: Number(e.target.value)})}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200 font-mono"
                      />
                    </div>
                  )}

                  <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setIsAddRabOpen(false)}
                      className="px-3 py-1.5 rounded-md bg-gray-50 hover:bg-gray-100 font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-semibold"
                    >
                      Commit Line
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {financeTab === "ahs" && (
        <div className="space-y-4" id="ahs_calculator_tab">
          <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-200">
            <div>
              <h2 className="text-lg font-semibold text-gray-950 flex items-center gap-1.5">
                <Calculator size={18} className="text-purple-650" />
                Indonesian Analisa Harga Satuan Pekerjaan (AHS/AHSP)
              </h2>
              <p className="text-xs text-gray-500">Break unit costs down to constituent labor coefficient, wood raw materials, and workspace overheads.</p>
            </div>
            <button
              onClick={() => {
                setIsAhsBuilderOpen(true);
                setAhsComponentsList([]);
              }}
              className="flex items-center gap-1 bg-slate-900 text-white rounded-lg px-3 py-1.5 text-xs font-semibold hover:bg-slate-800"
            >
              <Plus size={14} /> Design Custom AHS Model
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ahsAnalyses.map(analysis => {
              return (
                <div key={analysis.id} className="bg-white rounded-xl border border-gray-200 p-5 space-y-4 flex flex-col justify-between shadow-xs">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start gap-2">
                      <span className="font-bold text-gray-900 text-sm">{analysis.workName}</span>
                      <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 text-[10px] font-bold uppercase font-mono">
                        Per {analysis.unitOutput}
                      </span>
                    </div>

                    <div className="space-y-1.5 border-t border-gray-100 pt-3">
                      <span className="font-semibold text-[10px] text-gray-400 block uppercase tracking-wider">Coefficient breakdown</span>
                      <div className="space-y-1 text-xs">
                        {analysis.components.map((comp, idx) => (
                          <div key={idx} className="flex justify-between text-gray-700 font-mono">
                            <span>[{comp.type}] {comp.name}</span>
                            <span className="text-gray-500">
                              {comp.coefficient} x Rp {comp.price.toLocaleString()} = <span className="font-semibold text-slate-800">Rp {comp.total.toLocaleString()}</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 flex justify-between items-center text-xs mt-2">
                    <span className="text-gray-500 font-semibold flex items-center gap-1">
                      <Percent size={12} /> Overhead markup ({analysis.overheadPercentage}%)
                    </span>
                    <span className="font-mono text-gray-900 font-bold text-sm">
                      Total: Rp {analysis.totalUnitPrice.toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Construct AHS Model Interactive popup */}
          {isAhsBuilderOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-xl max-w-lg w-full p-6 space-y-4 h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900 flex items-center gap-1.5">
                    <Calculator className="text-purple-600" size={18} /> Construct Custom AHS Coefficient Model
                  </h3>
                  <button 
                    onClick={() => setIsAhsBuilderOpen(false)}
                    className="text-gray-400 hover:text-gray-700 font-semibold"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-3 text-xs text-gray-700 font-sans">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <label className="block mb-1 font-semibold">Specialty Work Designation Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Pasang Dinding Partisi Teak Veneer (m2)"
                        value={ahsWorkName}
                        onChange={e => setAhsWorkName(e.target.value)}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold">Yield output unit</label>
                      <input
                        type="text"
                        value={ahsUnitOutput}
                        onChange={e => setAhsUnitOutput(e.target.value)}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200 text-center"
                      />
                    </div>
                  </div>

                  {/* Add constituent component segment */}
                  <div className="bg-purple-50/40 p-4 rounded-xl border border-purple-100/50 space-y-3">
                    <span className="font-bold text-[10px] text-purple-800 block uppercase tracking-wider">Add constituent Component</span>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block mb-1 text-[10px]">Component Type</label>
                        <select
                          value={tempComp.type}
                          onChange={e => setTempComp({...tempComp, type: e.target.value as AhsComponentType})}
                          className="w-full bg-white px-2 py-1 rounded-md border border-purple-200 text-xs"
                        >
                          <option value="Material">Material (Bahan)</option>
                          <option value="Labor">Labor (Tenaga)</option>
                          <option value="Equipment">Equipment (Alat)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block mb-1 text-[10px]">Designation Name</label>
                        <input
                          type="text"
                          placeholder="e.g. Kayu Teak 15mm"
                          value={tempComp.name}
                          onChange={e => setTempComp({...tempComp, name: e.target.value})}
                          className="w-full bg-white px-2 py-1 rounded-md border border-purple-200 text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block mb-1 text-[10px]">Indonesian coefficient</label>
                        <input
                          type="number"
                          step="0.001"
                          placeholder="e.g. 0.35"
                          value={tempComp.coefficient}
                          onChange={e => setTempComp({...tempComp, coefficient: Number(e.target.value)})}
                          className="w-full bg-white px-2 py-1 rounded-md border border-purple-200 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block mb-1 text-[10px]">Standard Segment Unit Price (Rp)</label>
                        <input
                          type="number"
                          placeholder="e.g. 150000"
                          value={tempComp.price === 0 ? "" : tempComp.price}
                          onChange={e => setTempComp({...tempComp, price: Number(e.target.value)})}
                          className="w-full bg-white px-2 py-1 rounded-md border border-purple-200 text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={handleAddTempComponent}
                        className="bg-purple-700 hover:bg-purple-600 font-semibold px-3 py-1 rounded-sm text-white text-[11px]"
                      >
                        + Push Component to Stack
                      </button>
                    </div>
                  </div>

                  {/* Components stack list */}
                  <div className="space-y-2 max-h-36 overflow-y-auto">
                    <span className="font-semibold text-gray-400 block text-[10px] uppercase">Active Assembly stack list</span>
                    {ahsComponentsList.length === 0 ? (
                      <div className="text-center p-3 text-gray-400 text-[10px] italic">No parts pushed. Pushing components calculates the dynamic total.</div>
                    ) : (
                      ahsComponentsList.map((c, i) => (
                        <div key={i} className="flex justify-between items-center p-2 bg-gray-50 rounded-md border border-gray-200 text-[11px]">
                          <div>
                            <span className="font-bold text-gray-500 mr-1">[{c.type}]</span>
                            <span className="text-gray-800">{c.name}</span>
                            <span className="ml-2 text-gray-400 font-mono">{c.coefficient} x Rp {c.price.toLocaleString()}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveTempComponent(i)}
                            className="text-red-500 hover:text-red-700 px-1 hover:bg-red-50 text-xs font-bold"
                          >
                            ✕
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100">
                    <div>
                      <label className="block mb-1 font-semibold">Workspace Overhead markup (%)</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={ahsOverheadPercentage}
                        onChange={e => setAhsOverheadPercentage(Number(e.target.value))}
                        className="w-full bg-white px-3 py-1.5 rounded-md border border-gray-200 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold text-gray-500 text-[10px] uppercase">Dynamic Output pricing</label>
                      <div className="text-md font-mono font-bold text-purple-800 bg-purple-50 p-1.5 rounded-lg text-center border border-purple-200">
                        Rp {Math.round(ahsComponentsList.reduce((sum, c) => sum + (c.coefficient * c.price), 0) * (1 + ahsOverheadPercentage/100)).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setIsAhsBuilderOpen(false)}
                      className="px-3 py-1.5 rounded-md bg-gray-50 hover:bg-gray-100 font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleCommitAhsModel}
                      className="px-3 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-semibold"
                    >
                      Assemble BAST-Ready AHS
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
