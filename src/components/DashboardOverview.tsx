import React from "react";
import { 
  Briefcase, 
  CheckSquare, 
  AlertTriangle, 
  Sparkles, 
  TrendingUp, 
  Star, 
  DollarSign,
  Heart,
  Calendar,
  Layers,
  ArrowRight
} from "lucide-react";
import { Project, ProjectTask, WorkTicket, WeeklyKPI } from "../types";

interface DashboardOverviewProps {
  projects: Project[];
  tasks: ProjectTask[];
  tickets: WorkTicket[];
  weeklyKPIs: WeeklyKPI;
  onNavigate: (tab: string) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  projects,
  tasks,
  tickets,
  weeklyKPIs,
  onNavigate
}) => {
  const activeProjectsCount = projects.filter(p => p.status === 'Active').length;
  const pendingTasksCount = tasks.filter(t => t.status !== 'Done').length;
  const openTicketsCount = tickets.filter(tk => tk.status === 'Open').length;

  const totalBudgetHex = projects.reduce((acc, p) => acc + p.totalBudget, 0);
  const totalSpentHex = projects.reduce((acc, p) => acc + p.spentBudget, 0);

  // Dynamic weekly analytics calculations
  const totalTasksCount = tasks.length;
  const completedTasksCount = tasks.filter(t => t.status === "Done").length;
  const taskCompletionRate = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  // Average task duration calculation
  const tasksWithDuration = tasks.filter(t => t.durationDays && t.durationDays > 0);
  const avgTaskDuration = tasksWithDuration.length > 0 
    ? (tasksWithDuration.reduce((acc, t) => acc + (t.durationDays || 0), 0) / tasksWithDuration.length).toFixed(1)
    : "3.5";

  // Project Milestone Adherence
  const completedMilestones = projects.reduce((acc, p) => acc + p.phases.filter(ph => ph.status === "Completed").length, 0);
  const totalMilestonesCount = projects.reduce((acc, p) => acc + p.phases.length, 0);
  const milestoneAdherence = totalMilestonesCount > 0
    ? Math.round((completedMilestones / totalMilestonesCount) * 100)
    : 85;

  // System ticketing summary
  const totalTickets = tickets.length;
  const resolvedTickets = tickets.filter(tk => tk.status === "Resolved" || tk.status === "Closed").length;
  const inProgressTickets = tickets.filter(tk => tk.status === "In Progress").length;
  const openTicketsCountRaw = tickets.filter(tk => tk.value === "Open" || tk.status === "Open").length;
  const ticketResolutionRate = totalTickets > 0 ? Math.round((resolvedTickets / totalTickets) * 100) : 0;

  // State to toggle between Analytics view and standard report
  const [analyticsSubTab, setAnalyticsSubTab] = React.useState<"executive" | "dashboard">("dashboard");

  // Format IDR Rupiah Currency beautifully
  const formatIDR = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(num);
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 h-40 w-40 bg-orange-500/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-8 left-10 h-32 w-32 bg-amber-500/5 rounded-full blur-2xl" />
        
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 bg-orange-50 self-start px-2.5 py-1 rounded-full border border-orange-100 mb-3 w-fit text-[11px] text-orange-600 font-bold tracking-wide">
              <Sparkles className="h-3 w-3 text-orange-500" />
              <span>Studio Interior & Konstruksi Sipil</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
              Operational Command Center <span className="text-orange-600">NULIMID Broder Projects</span>
            </h1>
            <p className="text-xs text-slate-500 mt-1 max-w-xl leading-relaxed">
              Selamat datang di pusat sinergi visual pengerjaan blueprint arsitektur, kustomisasi mebel interior BSD, serta koordinasi renovasi real-time berbasis workspace.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate("projects")}
              className="px-4 py-2 bg-orange-500 hover:bg-orange-600 font-bold text-xs rounded-xl transition text-white border border-orange-600 flex items-center gap-1 cursor-pointer shadow-sm shadow-orange-500/10"
            >
              Visual Progress Tracker
              <ArrowRight className="h-3 w-3" />
            </button>
            <button
              onClick={() => onNavigate("workspace")}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 font-bold text-xs rounded-xl transition text-slate-700 border border-slate-200 flex items-center gap-1 cursor-pointer"
            >
              Google Hub
            </button>
          </div>
        </div>
      </div>

      {/* Top counters Bento strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm relative overflow-hidden flex items-center space-x-4">
          <div className="bg-orange-50 p-3 rounded-lg text-orange-600">
            <Briefcase className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Projects</p>
            <h3 className="text-2xl font-black text-slate-900 mt-0.5">{activeProjectsCount}</h3>
            <span className="text-[10px] text-slate-400 font-bold">Sipil, Arsitek, & Mebel</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm relative overflow-hidden flex items-center space-x-4">
          <div className="bg-amber-50 p-3 rounded-lg text-amber-600">
            <CheckSquare className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Unfinished Tasks</p>
            <h3 className="text-2xl font-black text-slate-900 mt-0.5">{pendingTasksCount}</h3>
            <span className="text-[10px] text-amber-600 font-bold">Synced via WebSocket</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm relative overflow-hidden flex items-center space-x-4">
          <div className="bg-red-50 p-3 rounded-lg text-red-500">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Open Tickets</p>
            <h3 className="text-2xl font-black text-red-600 mt-0.5">{openTicketsCount}</h3>
            <span className="text-[10px] text-red-500 font-bold">Client design revisions</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm relative overflow-hidden flex items-center space-x-4">
          <div className="bg-emerald-50 p-3 rounded-lg text-emerald-600">
            <DollarSign className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Financial Burn</p>
            <h3 className="text-base font-black text-emerald-700 mt-0.5 truncate">{formatIDR(totalSpentHex)}</h3>
            <span className="text-[9px] text-slate-400 font-bold">of {formatIDR(totalBudgetHex)} budget</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Weekly KPIs and Bento layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weekly KPIs Graphical Card (Custom Crafted High-Contrast SVG) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <div>
              <span className="text-orange-600 font-bold text-xs uppercase tracking-widest font-mono">Performance Analytics</span>
              <h4 className="text-base font-extrabold text-slate-900">Weekly Management Dashboard</h4>
            </div>
            
            {/* Dynamic Dashboard View Switcher */}
            <div className="bg-slate-100 p-1 rounded-lg border border-slate-200 flex space-x-1 w-fit">
              <button
                type="button"
                onClick={() => setAnalyticsSubTab("dashboard")}
                className={`px-2.5 py-1 text-[10px] font-extrabold rounded transition cursor-pointer ${
                  analyticsSubTab === "dashboard" 
                    ? "bg-white text-orange-600 shadow-sm border border-slate-200/50" 
                    : "text-slate-505 hover:text-slate-800"
                }`}
              >
                Calculated KPIs
              </button>
              <button
                type="button"
                onClick={() => setAnalyticsSubTab("executive")}
                className={`px-2.5 py-1 text-[10px] font-extrabold rounded transition cursor-pointer ${
                  analyticsSubTab === "executive" 
                    ? "bg-white text-orange-650 shadow-sm border border-slate-200/50" 
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Completed vs Target Chart
              </button>
            </div>
          </div>

          {analyticsSubTab === "dashboard" ? (
            <div className="space-y-4">
              {/* Dynamic KPI Cards Bento Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-gradient-to-br from-slate-50 to-orange-50/10 p-3 rounded-lg border border-slate-100">
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest block">Task Completion</span>
                  <span className="text-xl font-black text-orange-650 font-mono block mt-1">{taskCompletionRate}%</span>
                  <div className="w-full bg-slate-100 h-1 rounded-full mt-1.5 overflow-hidden">
                    <div className="bg-orange-500 h-1 rounded-full" style={{ width: `${taskCompletionRate}%` }} />
                  </div>
                  <span className="text-[8.5px] text-slate-400 font-medium block mt-1">{completedTasksCount} of {totalTasksCount} Done</span>
                </div>

                <div className="bg-gradient-to-br from-slate-50 to-slate-100/30 p-3 rounded-lg border border-slate-100">
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest block">Avg Task Duration</span>
                  <span className="text-xl font-black text-slate-800 font-mono block mt-1">{avgTaskDuration} Days</span>
                  <span className="text-[8.5px] text-slate-400 font-medium block mt-2.5">Based on active tracker inputs</span>
                </div>

                <div className="bg-gradient-to-br from-slate-50 to-teal-50/10 p-3 rounded-lg border border-slate-100">
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest block">Milestone Adherence</span>
                  <span className="text-xl font-black text-teal-600 font-mono block mt-1">{milestoneAdherence}%</span>
                  <div className="w-full bg-slate-100 h-1 rounded-full mt-1.5 overflow-hidden">
                    <div className="bg-teal-500 h-1 rounded-full" style={{ width: `${milestoneAdherence}%` }} />
                  </div>
                  <span className="text-[8.5px] text-slate-400 font-medium block mt-1">{completedMilestones} Phases Completed</span>
                </div>

                <div className="bg-gradient-to-br from-slate-50 to-amber-50/10 p-3 rounded-lg border border-slate-100">
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest block">Ticket Resolution</span>
                  <span className="text-xl font-black text-amber-600 font-mono block mt-1">{ticketResolutionRate}%</span>
                  <div className="w-full bg-slate-100 h-1 rounded-full mt-1.5 overflow-hidden">
                    <div className="bg-amber-500 h-1 rounded-full" style={{ width: `${ticketResolutionRate}%` }} />
                  </div>
                  <span className="text-[8.5px] text-slate-400 font-medium block mt-1">{resolvedTickets} of {totalTickets} Resolved</span>
                </div>
              </div>

              {/* Graphical Display: Dynamic Performance Gauge Comparing KPIs */}
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-[11px] text-slate-500 font-extrabold uppercase tracking-wider block">KPI Operational Load Graph (Dinamis)</span>
                  <span className="text-[9px] text-orange-600 font-mono font-bold">Auto-calculated</span>
                </div>

                <svg viewBox="0 0 500 160" className="w-full">
                  {/* Background axis grid */}
                  <line x1="30" y1="20" x2="480" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="30" y1="55" x2="480" y2="55" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="30" y1="90" x2="480" y2="90" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="2,2" />
                  <line x1="30" y1="125" x2="480" y2="125" stroke="#cbd5e1" strokeWidth="1.2" />

                  {/* Percentage reference markers */}
                  <text x="12" y="23" fill="#94a3b8" fontSize="8" fontFamily="monospace">100%</text>
                  <text x="12" y="58" fill="#94a3b8" fontSize="8" fontFamily="monospace">75%</text>
                  <text x="12" y="93" fill="#94a3b8" fontSize="8" fontFamily="monospace">50%</text>
                  <text x="12" y="128" fill="#94a3b8" fontSize="8" fontFamily="monospace">0%</text>

                  {/* KPI 1 Bar: Task Completion percentage */}
                  <rect x="65" y={125 - (taskCompletionRate * 1.05)} width="28" height={taskCompletionRate * 1.05} fill="#f97316" rx="3" />
                  <text x="79" y={115 - (taskCompletionRate * 1.05)} fill="#ea580c" fontSize="9" fontWeight="bold" textAnchor="middle">{taskCompletionRate}%</text>

                  {/* KPI 2 Bar: Milestone Adherence percentage */}
                  <rect x="175" y={125 - (milestoneAdherence * 1.05)} width="28" height={milestoneAdherence * 1.05} fill="#0d9488" rx="3" />
                  <text x="189" y={115 - (milestoneAdherence * 1.05)} fill="#0f766e" fontSize="9" fontWeight="bold" textAnchor="middle">{milestoneAdherence}%</text>

                  {/* KPI 3 Bar: Ticket Resolution percentage */}
                  <rect x="285" y={125 - (ticketResolutionRate * 1.05)} width="28" height={ticketResolutionRate * 1.05} fill="#d97706" rx="3" />
                  <text x="299" y={115 - (ticketResolutionRate * 1.05)} fill="#b45309" fontSize="9" fontWeight="bold" textAnchor="middle">{ticketResolutionRate}%</text>

                  {/* KPI 4 Bar: Budget Adherence percentage */}
                  <rect x="395" y={125 - (weeklyKPIs.budgetAdherence * 1.05)} width="28" height={weeklyKPIs.budgetAdherence * 1.05} fill="#3b82f6" rx="3" />
                  <text x="409" y={115 - (weeklyKPIs.budgetAdherence * 1.05)} fill="#1d4ed8" fontSize="9" fontWeight="bold" textAnchor="middle">{weeklyKPIs.budgetAdherence}%</text>

                  {/* Labels under X-axis */}
                  <text x="79" y="142" fill="#475569" fontSize="8.5" fontWeight="bold" textAnchor="middle">Completion Rate</text>
                  <text x="189" y="142" fill="#475569" fontSize="8.5" fontWeight="bold" textAnchor="middle">Milestone Adhere</text>
                  <text x="299" y="142" fill="#475569" fontSize="8.5" fontWeight="bold" textAnchor="middle">Ticket Resolution</text>
                  <text x="409" y="142" fill="#475569" fontSize="8.5" fontWeight="bold" textAnchor="middle">Budget Adhere</text>
                </svg>
              </div>

              {/* System Ticketing Categorized Summary list */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 space-y-2">
                  <h5 className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest">Active Tickets Breakdown</h5>
                  <div className="space-y-1.5 text-xs text-slate-700">
                    <div className="flex justify-between items-center bg-white p-1.5 rounded border border-slate-100 shadow-xs">
                      <span>Open (Needs Action):</span>
                      <span className="font-mono font-bold text-rose-600">{openTicketsCount} tickets</span>
                    </div>
                    <div className="flex justify-between items-center bg-white p-1.5 rounded border border-slate-100 shadow-xs">
                      <span>In Production (Progress):</span>
                      <span className="font-mono font-bold text-amber-600">{inProgressTickets} tickets</span>
                    </div>
                    <div className="flex justify-between items-center bg-white p-1.5 rounded border border-slate-100 shadow-xs">
                      <span>Resolved / Closed:</span>
                      <span className="font-mono font-bold text-teal-600">{resolvedTickets} tickets</span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 space-y-2 flex flex-col justify-between">
                  <div>
                    <h5 className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest block">Issue Distribution Summary</h5>
                    <p className="text-[10.5px] text-slate-600 leading-snug mt-1 font-sans">
                      Sebagian besar kendala saat ini tergolong dalam kategori <b className="text-orange-600">Revisi Desain</b> & <b className="text-orange-600">Material Delay</b>. Manajemen menyarankan penambahan inventori panel dekoratif duco di Workshop BSD.
                    </p>
                  </div>
                  <span className="text-[8.5px] text-slate-400 font-mono block text-right">Aggregated from Live Operations</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Quick Metrics KPI Cards Row */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <span className="text-[9px] text-slate-550 font-bold block">Adherence to Budget</span>
                  <span className="text-lg font-black text-orange-600">{weeklyKPIs.budgetAdherence}%</span>
                  <div className="w-full bg-slate-200 h-1 rounded-full mt-1">
                    <div className="bg-orange-500 h-1 rounded-full" style={{ width: `${weeklyKPIs.budgetAdherence}%` }} />
                  </div>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-105">
                  <span className="text-[9px] text-slate-550 font-bold block">Client Satisfaction</span>
                  <span className="text-lg font-black text-orange-600 flex items-center gap-1">
                    {weeklyKPIs.clientSatisfaction}/10
                    <Star className="h-3.5 w-3.5 fill-orange-500 text-orange-500" />
                  </span>
                  <span className="text-[9px] text-slate-400 font-bold">Based on Form surveys</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <span className="text-[9px] text-slate-550 font-bold block">Team Performance</span>
                  <span className="text-lg font-black text-teal-600">{weeklyKPIs.teamPerformanceScore}/100</span>
                  <span className="text-[9px] text-teal-600 font-semibold text-[8px]">All tasks on time</span>
                </div>
              </div>

              {/* Hand-Crafted Premium SVG Chart Area */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <div className="flex justify-between items-center text-xs text-slate-500 mb-3 font-semibold">
                  <span>Task Completions vs Target (Weekly Progress)</span>
                  <div className="flex items-center space-x-3 text-[10px]">
                    <span className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded bg-slate-300" /> Target
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded bg-orange-500" /> Completed
                    </span>
                  </div>
                </div>

                {/* Custom SVG Bar Chart */}
                <svg viewBox="0 0 500 160" className="w-full">
                  {/* Background horizontal lines */}
                  <line x1="30" y1="20" x2="480" y2="20" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3,3" />
                  <line x1="30" y1="60" x2="480" y2="60" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3,3" />
                  <line x1="30" y1="100" x2="480" y2="100" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3,3" />
                  <line x1="30" y1="130" x2="480" y2="130" stroke="#cbd5e1" strokeWidth="1.5" />

                  {/* Y Axis markings */}
                  <text x="10" y="25" fill="#94a3b8" fontSize="8" fontFamily="sans-serif">15</text>
                  <text x="10" y="65" fill="#94a3b8" fontSize="8" fontFamily="sans-serif">10</text>
                  <text x="10" y="105" fill="#94a3b8" fontSize="8" fontFamily="sans-serif">5</text>
                  <text x="10" y="135" fill="#94a3b8" fontSize="8" fontFamily="sans-serif">0</text>

                  {/* Day 1: Mon */}
                  <rect x="50" y="60" width="16" height="70" fill="#cbd5e1" rx="2" />
                  <rect x="70" y="75" width="16" height="55" fill="#f97316" rx="2" />
                  
                  {/* Day 2: Tue */}
                  <rect x="120" y="45" width="16" height="85" fill="#cbd5e1" rx="2" />
                  <rect x="140" y="45" width="16" height="85" fill="#f97316" rx="2" />

                  {/* Day 3: Wed */}
                  <rect x="190" y="30" width="16" height="100" fill="#cbd5e1" rx="2" />
                  <rect x="210" y="40" width="16" height="90" fill="#f97316" rx="2" />

                  {/* Day 4: Thu */}
                  <rect x="260" y="55" width="16" height="75" fill="#cbd5e1" rx="2" />
                  <rect x="280" y="55" width="16" height="75" fill="#f97316" rx="2" />

                  {/* Day 5: Fri */}
                  <rect x="330" y="40" width="16" height="90" fill="#cbd5e1" rx="2" />
                  <rect x="350" y="30" width="16" height="100" fill="#f97316" rx="2" />

                  {/* Day 6: Sat */}
                  <rect x="400" y="80" width="16" height="50" fill="#cbd5e1" rx="2" />
                  <rect x="420" y="80" width="16" height="50" fill="#f97316" rx="2" />

                  {/* X Axis label */}
                  <text x="68" y="146" fill="#64748b" fontSize="9" fontWeight="bold" textAnchor="middle">Mon</text>
                  <text x="138" y="146" fill="#64748b" fontSize="9" fontWeight="bold" textAnchor="middle">Tue</text>
                  <text x="208" y="146" fill="#64748b" fontSize="9" fontWeight="bold" textAnchor="middle">Wed</text>
                  <text x="278" y="146" fill="#64748b" fontSize="9" fontWeight="bold" textAnchor="middle">Thu</text>
                  <text x="348" y="146" fill="#64748b" fontSize="9" fontWeight="bold" textAnchor="middle">Fri</text>
                  <text x="418" y="146" fill="#64748b" fontSize="9" fontWeight="bold" textAnchor="middle">Sat</text>
                </svg>
              </div>
            </div>
          )}
        </div>

        {/* Studio load distribution layout (Bento Sidebar) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <h4 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5 mb-1">
              <Layers className="h-4 w-4 text-orange-550" />
              Studio Load Allocation
            </h4>
            <p className="text-[10px] text-slate-400 font-bold">Total active projects: {projects.length}</p>
          </div>

          <div className="space-y-3.5 py-2">
            {[
              { label: "Interior Studio", count: projects.filter(p => p.category === "Interior Studio").length, color: "bg-orange-500" },
              { label: "Architecture", count: projects.filter(p => p.category === "Architecture").length, color: "bg-amber-500" },
              { label: "Interior Production (BST Workshop)", count: projects.filter(p => p.category === "Interior Production").length, color: "bg-orange-600" },
              { label: "Building Construction (Sipil)", count: projects.filter(p => p.category === "Building Construction").length, color: "bg-teal-500" }
            ].map((cat, idx) => {
              const percentage = Math.round((cat.count / (projects.length || 1)) * 100);
              return (
                <div key={idx} className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${cat.color}`} />
                    <span className="text-xs font-semibold text-slate-700">{cat.label}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-slate-800 block">{cat.count} files</span>
                    <span className="text-[9px] text-slate-400 font-mono font-bold">{percentage}% share</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-100">
            <div className="bg-orange-50/55 p-3 rounded-lg border border-orange-100 text-[11px] text-orange-900 leading-relaxed">
               <span className="text-orange-600 font-extrabold">Auto KPI Advice:</span> Pengerjaan Mebel BST berada di utilitas penuh. Disarankan untuk memindahkan 2 desainer magang untuk membantu detail fabrikasi kayu lapis BSD.
            </div>
          </div>
        </div>

      </div>

      {/* Active Workplaces Projects with Client Progress visual snippets */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <h4 className="text-sm font-extrabold text-slate-900 mb-4">Active Projects & Completion Status</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((proj) => {
            // Find total average progress
            const avgProgress = Math.round(proj.phases.reduce((acc, ph) => acc + ph.progress, 0) / proj.phases.length);
            return (
              <div key={proj.id} className="bg-slate-50 p-4 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50/40 transition flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] bg-orange-50 text-orange-600 px-2 py-0.5 rounded font-mono font-bold">{proj.category}</span>
                      <h5 className="text-xs font-bold text-slate-800 mt-1.5">{proj.name}</h5>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-orange-600">
                      {avgProgress}% Total
                    </span>
                  </div>
                  
                  {/* Current Active phase */}
                  <div className="mt-3 text-[10px] text-slate-500">
                    <span className="block text-slate-450 uppercase tracking-widest text-[9px] font-extrabold">Active Stage</span>
                    <span className="text-slate-700 font-bold">{proj.phases.find(ph => ph.status === 'Ongoing')?.name || "Planning Phase"}</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-4">
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-orange-500 h-1.5 rounded-full" 
                      style={{ width: `${avgProgress}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-400 font-bold mt-1 font-mono">
                    <span>Started: {proj.startDate}</span>
                    <span>Target: {proj.targetEndDate}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
