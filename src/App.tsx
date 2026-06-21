import { useState, useEffect, useRef } from "react";
import { User } from "firebase/auth";
import { 
  Building2, 
  RefreshCw, 
  Sparkles, 
  MessageSquare, 
  Settings, 
  HelpCircle,
  Video,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { 
  UserRole, 
  Project, 
  ProjectTask, 
  WorkTicket, 
  WeeklyKPI, 
  WorkspaceNotification, 
  CollaborationMessage,
  Warehouse,
  MaterialItem,
  ToolItem,
  InventoryLog,
  BastDocument,
  FinancialTransaction,
  RabItem,
  AhsAnalysis
} from "./types";
import { initAuth, googleSignIn, logout, setAccessTokenDirectly } from "./services/firebaseAuth";
import WorkspaceService from "./services/workspaceService";

// Import modular layouts
import { Navigation } from "./components/Navigation";
import { DashboardOverview } from "./components/DashboardOverview";
import { VisualProjectBoard } from "./components/VisualProjectBoard";
import { TaskBoard } from "./components/TaskBoard";
import { TicketingSystem } from "./components/TicketingSystem";
import { WorkspaceIntegrationsPanel } from "./components/WorkspaceIntegrationsPanel";
import { RolePermissionManager } from "./components/RolePermissionManager";
import { CollaborationChat } from "./components/CollaborationChat";
import { GudangLogistik } from "./components/GudangLogistik";
import { KeuanganRAB } from "./components/KeuanganRAB";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [currentRole, setCurrentRole] = useState<UserRole>("Admin");
  
  // Real Google Sign in states
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Connection and live synchronizer states
  const [connectionStatus, setConnectionStatus] = useState<"connected" | "disconnected" | "connecting">("connecting");
  const wsRef = useRef<WebSocket | null>(null);

  // Dynamic Workspace State
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [tickets, setTickets] = useState<WorkTicket[]>([]);
  const [notifications, setNotifications] = useState<WorkspaceNotification[]>([]);
  const [chatMessages, setChatMessages] = useState<CollaborationMessage[]>([]);

  // Logistics & Warehousing States
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [tools, setTools] = useState<ToolItem[]>([]);
  const [inventoryLogs, setInventoryLogs] = useState<InventoryLog[]>([]);
  const [bastDocuments, setBastDocuments] = useState<BastDocument[]>([]);

  // Finance, RAB Budgeting, and AHS Estimations
  const [financialTransactions, setFinancialTransactions] = useState<FinancialTransaction[]>([]);
  const [rabItems, setRabItems] = useState<RabItem[]>([]);
  const [ahsAnalyses, setAhsAnalyses] = useState<AhsAnalysis[]>([]);

  // Analytics State metrics (dynamic fallback computation)
  const [weeklyKPIs] = useState<WeeklyKPI>({
    weekStarting: "2026-06-21",
    tasksCompleted: 14,
    tasksTarget: 18,
    activeProjects: 3,
    budgetAdherence: 94,
    clientSatisfaction: 8.8,
    ticketsResolved: 8,
    ticketsTotal: 10,
    teamPerformanceScore: 88
  });

  // Load default simulated content on start immediately
  useEffect(() => {
    // 1. Initial HTTP poll in case WebSocket isn't up first
    loadLocalFallbackData();

    // 2. Setup Firebase Auth SSO check
    initAuth(
      (verifiedUser, workspaceToken) => {
        setUser(verifiedUser);
        setToken(workspaceToken);
        // Force sync active token in auth handlers
        setAccessTokenDirectly(workspaceToken);
      },
      () => {
        // Not logged in is okay, user will see clear SSO buttons
      }
    );

    // 3. Establish WebSocket connection to backend Node.js server
    connectWebSocket();

    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  const loadLocalFallbackData = async () => {
    try {
      const pRes = await fetch("/api/projects");
      const tRes = await fetch("/api/tasks");
      const tkRes = await fetch("/api/tickets");
      const nRes = await fetch("/api/notifications");
      const cRes = await fetch("/api/chat");
      
      // Logistics & Finance endpoints
      const whRes = await fetch("/api/warehouses");
      const mRes = await fetch("/api/materials");
      const tlRes = await fetch("/api/tools");
      const lgRes = await fetch("/api/inventory-logs");
      const bstRes = await fetch("/api/bast-documents");
      const finRes = await fetch("/api/financials");
      const rabRes = await fetch("/api/rab");
      const ahsRes = await fetch("/api/ahs");

      if (pRes.ok) setProjects(await pRes.json());
      if (tRes.ok) setTasks(await tRes.json());
      if (tkRes.ok) setTickets(await tkRes.json());
      if (nRes.ok) setNotifications(await nRes.json());
      if (cRes.ok) setChatMessages(await cRes.json());
      
      if (whRes.ok) setWarehouses(await whRes.json());
      if (mRes.ok) setMaterials(await mRes.json());
      if (tlRes.ok) setTools(await tlRes.json());
      if (lgRes.ok) setInventoryLogs(await lgRes.json());
      if (bstRes.ok) setBastDocuments(await bstRes.json());
      if (finRes.ok) setFinancialTransactions(await finRes.json());
      if (rabRes.ok) setRabItems(await rabRes.json());
      if (ahsRes.ok) setAhsAnalyses(await ahsRes.json());
    } catch (e) {
      console.warn("Falling back to local React storage. No server pipeline found.");
    }
  };

  const connectWebSocket = () => {
    try {
      setConnectionStatus("connecting");
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnectionStatus("connected");
      };

      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          
          switch (payload.type) {
            case "INITIAL_SYNC":
              const rawData = payload.data;
              if (rawData.projects) setProjects(rawData.projects);
              if (rawData.tasks) setTasks(rawData.tasks);
              if (rawData.tickets) setTickets(rawData.tickets);
              if (rawData.notifications) setNotifications(rawData.notifications);
              if (rawData.chatMessages) setChatMessages(rawData.chatMessages);
              
              if (rawData.warehouses) setWarehouses(rawData.warehouses);
              if (rawData.materials) setMaterials(rawData.materials);
              if (rawData.tools) setTools(rawData.tools);
              if (rawData.inventoryLogs) setInventoryLogs(rawData.inventoryLogs);
              if (rawData.bastDocuments) setBastDocuments(rawData.bastDocuments);
              if (rawData.financialTransactions) setFinancialTransactions(rawData.financialTransactions);
              if (rawData.rabItems) setRabItems(rawData.rabItems);
              if (rawData.ahsAnalyses) setAhsAnalyses(rawData.ahsAnalyses);
              break;
            case "SYNC_PROJECT":
              setProjects(prev => [...prev, payload.data]);
              break;
            case "SYNC_PROJECT_UPDATE":
              setProjects(prev => prev.map(p => p.id === payload.data.id ? payload.data : p));
              break;
            case "SYNC_TASK":
              setTasks(prev => [...prev, payload.data]);
              break;
            case "SYNC_TASK_UPDATE":
              setTasks(prev => prev.map(t => t.id === payload.data.id ? payload.data : t));
              break;
            case "SYNC_TICKET":
              setTickets(prev => [...prev, payload.data]);
              break;
            case "SYNC_TICKET_UPDATE":
              setTickets(prev => prev.map(t => t.id === payload.data.id ? payload.data : t));
              break;
            case "SYNC_NOTIFICATION":
              setNotifications(prev => [payload.data, ...prev]);
              break;
            case "SYNC_NOTIFICATION_READ_ALL":
              setNotifications(prev => prev.map(n => ({ ...n, read: true })));
              break;
            case "NEW_MESSAGE":
              setChatMessages(prev => [...prev, payload.data]);
              break;
            case "SYNC_MATERIAL":
              setMaterials(prev => [...prev, payload.data]);
              break;
            case "SYNC_MATERIAL_UPDATE":
              setMaterials(prev => prev.map(m => m.id === payload.data.id ? payload.data : m));
              break;
            case "SYNC_TOOL":
              setTools(prev => [...prev, payload.data]);
              break;
            case "SYNC_TOOL_UPDATE":
              setTools(prev => prev.map(t => t.id === payload.data.id ? payload.data : t));
              break;
            case "SYNC_INVENTORY_LOG":
              setInventoryLogs(prev => [payload.data, ...prev]);
              break;
            case "SYNC_BAST":
              setBastDocuments(prev => [payload.data, ...prev]);
              break;
            case "SYNC_BAST_UPDATE":
              setBastDocuments(prev => prev.map(d => d.id === payload.data.id ? payload.data : d));
              break;
            case "SYNC_FINANCIAL":
              setFinancialTransactions(prev => [payload.data, ...prev]);
              break;
            case "SYNC_RAB":
              setRabItems(prev => [...prev, payload.data]);
              break;
            case "SYNC_RAB_DELETE":
              setRabItems(prev => prev.filter(r => r.id !== payload.data));
              break;
            case "SYNC_AHS":
              setAhsAnalyses(prev => [...prev, payload.data]);
              break;
            default:
              break;
          }
        } catch (err) {
          console.error("Failed processing sync payload:", err);
        }
      };

      ws.onclose = () => {
        setConnectionStatus("disconnected");
        // Auto retry after 5 seconds to circumvent timeouts
        setTimeout(connectWebSocket, 5000);
      };

      ws.onerror = () => {
        setConnectionStatus("disconnected");
      };
    } catch (e) {
      console.error("WS initialize error:", e);
      setConnectionStatus("disconnected");
    }
  };

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        setAccessTokenDirectly(result.accessToken);
        
        // Post welcome notification
        addNotification(
          "Otorisasi Google Workspace Aktif",
          `Terhubung untuk ${result.user.email}. Google Drive & Sheets siap disinkronisasikan.`,
          "system"
        );
      }
    } catch (err) {
       console.error("SSO Error:", err);
    } finally {
       setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setToken(null);
  };

  // State Action wrappers to synchronize API and WebSocket feeds
  const addProject = async (proj: Partial<Project>) => {
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(proj)
      });
      if (res.ok) {
        const added = await res.json();
        setProjects(prev => [...prev, added]);
      }
    } catch (e) {
      // Local state fallback inside sandbox if server offline
      const tempProj = { ...proj, id: `proj_${Date.now()}` } as Project;
      setProjects(prev => [...prev, tempProj]);
    }
  };

  const updateProjectInBackend = async (proj: Project) => {
    try {
      const res = await fetch(`/api/projects/${proj.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(proj)
      });
      if (res.ok) {
        const updated = await res.json();
        setProjects(prev => prev.map(p => p.id === updated.id ? updated : p));
      }
    } catch (e) {
      setProjects(prev => prev.map(p => p.id === proj.id ? proj : p));
    }
  };

  const addTask = async (task: Partial<ProjectTask>) => {
    try {
      // Google Tasks automated sync if user authorized
      let syncedId = "";
      if (token && serviceAvailable()) {
        try {
          const workspaceSvc = new WorkspaceService(token);
          syncedId = await workspaceSvc.createGoogleTask(
            task.title || "Tugas NULIMID Broder",
            task.description || ""
          );
        } catch (err) {
          console.warn("Could not sync task directly to your google tasks list.");
        }
      }

      const payload = {
        ...task,
        syncedToGoogleTasks: !!syncedId,
        googleTaskId: syncedId
      };

      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const added = await res.json();
        setTasks(prev => [...prev, added]);
      }
    } catch (e) {
      const addedLocal = { ...task, id: `task_${Date.now()}` } as ProjectTask;
      setTasks(prev => [...prev, addedLocal]);
    }
  };

  const updateTaskInBackend = async (taskId: string, update: Partial<ProjectTask>) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(update)
      });
      if (res.ok) {
        const updated = await res.json();
        setTasks(prev => prev.map(t => t.id === updated.id ? updated : t));
      }
    } catch (e) {
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...update } : t));
    }
  };

  const addTicket = async (tk: Partial<WorkTicket>) => {
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tk)
      });
      if (res.ok) {
        const added = await res.json();
        setTickets(prev => [...prev, added]);
      }
    } catch (e) {
      const addedLocal = { ...tk, id: `tk_${Date.now()}`, status: "Open", createdAt: new Date().toISOString() } as WorkTicket;
      setTickets(prev => [...prev, addedLocal]);
    }
  };

  const updateTicketInBackend = async (ticketId: string, update: Partial<WorkTicket>) => {
    try {
      const res = await fetch(`/api/tickets/${ticketId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(update)
      });
      if (res.ok) {
        const updated = await res.json();
        setTickets(prev => prev.map(t => t.id === updated.id ? updated : t));
      }
    } catch (e) {
      setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, ...update } : t));
    }
  };

  // Notification generator over ws
  const addNotification = (title: string, body: string, type: any) => {
    const notif: WorkspaceNotification = {
      id: `not_${Date.now()}`,
      title,
      body,
      timestamp: new Date().toISOString(),
      type,
      read: false
    };
    setNotifications(prev => [notif, ...prev]);
  };

  const markNotificationsReceived = async () => {
    try {
      await fetch("/api/notifications/mark-read", { method: "POST" });
       setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (e) {
       setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    }
  };

  const sendNewChatMessage = (txt: string) => {
    if (wsRef.current && connectionStatus === "connected") {
      wsRef.current.send(JSON.stringify({
        type: "SEND_MESSAGE",
        data: {
          senderEmail: user?.email || "co_worker@broder.com",
          senderName: user?.displayName || `${currentRole} Workspace`,
          senderRole: currentRole,
          text: txt
        }
      }));
    } else {
      // Chat Fallback locally
      const localMsg: CollaborationMessage = {
        id: `msg_${Date.now()}`,
        senderEmail: user?.email || "fallback@broder.com",
        senderName: user?.displayName || `${currentRole} Guest`,
        senderRole: currentRole,
        text: txt,
        timestamp: new Date().toISOString()
      };
      setChatMessages(prev => [...prev, localMsg]);
    }
  };

  // Direct workspace proxy builders
  const serviceAvailable = () => !!token;

  // Real Gmail API Dispatch
  const sendEmailAlertDirectly = async (to: string, projName: string, detailStr: string, status: string) => {
    if (!token) return;
    try {
      const svc = new WorkspaceService(token);
      const host = window.location.origin;
      const emailBody = `
        <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f8fafc; color: #1e293b;">
          <h2 style="color: #0ea5e9;">BRODER PROJECT OPERATIONAL UPDATE</h2>
          <p>Halo,</p>
          <p>Kami ingin menginformasikan bahwa pengerjaan proyek <b>${projName}</b> memiliki pembaruan status:</p>
          <div style="padding: 15px; background-color: #ffffff; border-left: 4px solid #0ea5e9; border-radius: 4px; border: 1px solid #e2e8f0; margin: 15px 0;">
            <strong>Materi / Tahapan:</strong> ${detailStr}<br/>
            <strong>Status Pembaruan:</strong> <span style="color: #10b981; font-weight: bold;">${status}</span>
          </div>
          <p>Silakan pantau perkembangan proyek Anda secara visual dan transparan di hub operational kami.</p>
          <p style="font-size: 11px; color: #64748b;">Pesan otomatis dikirim melalui NULIMID Broder Workspace Hub.</p>
        </div>
      `;
      await svc.sendEmail(
        to, 
        `[NULIMID Broder] Update Progres: ${projName} - ${status}`, 
        emailBody
      );
    } catch (err) {
      console.warn("Gmail API sync silent. Skip email.");
    }
  };

  // Google Docs Blueprint Spec Compiler
  const compileDocsBlueprint = async (pName: string, desc: string, phases: any[]) => {
    if (!token) {
       alert("Harap login ke Google Workspace SSO terlebih dahulu!");
       return;
    }
    try {
      const svc = new WorkspaceService(token);
      const docId = await svc.createProjectSpecDoc(pName, desc, phases);
      addNotification("Google Docs Created", `File spesifikasi '${pName}' berhasil dibuat di G-Drive Anda!`, "system");
      window.open(`https://docs.google.com/document/d/${docId}`, "_blank");
    } catch (err) {
      alert("Docs Sync Fail. API setup or scopes is authorized.");
    }
  };

  // Google Calendar Meet scheduling
  const compileMeetSchedule = async (summary: string) => {
    if (!token) {
      alert("Harap login ke Google Workspace SSO terlebih dahulu!");
      return;
    }
    try {
      const svc = new WorkspaceService(token);
      const eventObj = {
        summary,
        description: "Rapat koordinasi lapangan terintegrasi NULIMID Broder Projects",
        startTime: new Date(Date.now() + 86400000).toISOString(),
        endTime: new Date(Date.now() + 86400000 + 3600000).toISOString(),
        attendeeEmail: "hadi.pm@broder.com"
      };
      const created = await svc.createMeeting(eventObj);
      addNotification("Rapat Meet Terjadwal", `${summary} berhasil ditambahkan di Google Calendar!`, "system");
      if (created.meetLink) {
        window.open(created.meetLink, "_blank");
      }
    } catch (err) {
      alert("Meet Sync Fail.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
      
      {/* Navigation header element */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentRole={currentRole}
        setCurrentRole={setCurrentRole}
        user={user}
        onLogout={handleLogout}
        onLogin={handleLogin}
        isLoggingIn={isLoggingIn}
        notifications={notifications}
        onMarkNotificationsRead={markNotificationsReceived}
        connectionStatus={connectionStatus}
      />

      {/* Main Container Stage Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        {activeTab === "overview" && (
          <DashboardOverview
            projects={projects}
            tasks={tasks}
            tickets={tickets}
            weeklyKPIs={weeklyKPIs}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === "projects" && (
          <VisualProjectBoard
            projects={projects}
            setProjects={setProjects}
            currentRole={currentRole}
            onUpdateProject={updateProjectInBackend}
            onPostNotification={addNotification}
            onGenerateDocSpec={compileDocsBlueprint}
            onGenerateMeetingLink={compileMeetSchedule}
            onSendEmailUpdate={sendEmailAlertDirectly}
          />
        )}

        {activeTab === "tasks" && (
          <TaskBoard
            tasks={tasks}
            projects={projects}
            currentRole={currentRole}
            onAddTask={addTask}
            onUpdateTask={updateTaskInBackend}
          />
        )}

        {activeTab === "tickets" && (
          <TicketingSystem
            tickets={tickets}
            projects={projects}
            currentRole={currentRole}
            user={user}
            onAddTicket={addTicket}
            onUpdateTicket={updateTicketInBackend}
            onPostNotification={addNotification}
            onSendEmailUpdate={sendEmailAlertDirectly}
          />
        )}

        {activeTab === "inventory" && (
          <GudangLogistik
            projects={projects}
            activeRole={currentRole}
            warehouses={warehouses}
            materials={materials}
            tools={tools}
            inventoryLogs={inventoryLogs}
            bastDocuments={bastDocuments}
            onRefresh={loadLocalFallbackData}
          />
        )}

        {activeTab === "accounting" && (
          <KeuanganRAB
            projects={projects}
            activeRole={currentRole}
            financialTransactions={financialTransactions}
            rabItems={rabItems}
            ahsAnalyses={ahsAnalyses}
            onRefresh={loadLocalFallbackData}
          />
        )}

        {activeTab === "workspace" && (
          <WorkspaceIntegrationsPanel
            token={token}
            user={user}
            onLogin={handleLogin}
            isLoggingIn={isLoggingIn}
          />
        )}

        {activeTab === "rbac" && (
          <RolePermissionManager
            currentRole={currentRole}
            setCurrentRole={setCurrentRole}
          />
        )}

        {/* Real-time Sticky Board & Collaborative Chat bottom grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4 border-t border-slate-900">
          
          {/* Keep-like workspace sticky boards panel (Equivalent of Keep api) */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl lg:col-span-1 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <span className="text-amber-400 font-bold text-xs uppercase tracking-widest block font-mono">Workspace Sticky note</span>
                <h4 className="text-xs font-black text-white">BSD Workshop Quick Board</h4>
              </div>
              <span className="text-[10px] bg-amber-950 text-amber-400 font-bold px-2 py-0.5 rounded border border-amber-900/40">Keep Board</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { title: "Slab Marmer Carrara Italy", desc: "Pastikan dipotong miring 45 derajat (bevel miter join) untuk kitchen island Penthouse.", color: "bg-amber-950/20 border-amber-900/40 text-amber-300" },
                { title: "Kode Duco Matte", desc: "Kombinasi 70% dark forest green + 30% satin varnished.", color: "bg-emerald-950/20 border-emerald-900/40 text-emerald-300" },
                { title: "LED Dimmable COB", desc: "Pesan 32 units, warm white 3000K untuk koridor drop ceiling Penthouse.", color: "bg-sky-950/20 border-sky-900/40 text-sky-300" },
                { title: "IMB Bali Vila", desc: "Verifikasi koordinasi drainase resapan air kolam renang Ubud.", color: "bg-indigo-950/20 border-indigo-900/40 text-indigo-300" }
              ].map((it, i) => (
                <div key={i} className={`p-3 rounded-lg border text-[11px] flex flex-col justify-between ${it.color}`}>
                   <span className="font-bold block mb-1">{it.title}</span>
                   <p className="text-[10px] opacity-80 leading-snug">{it.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Collaborative Workspace Real-Time chat (Columns 2) */}
          <div className="lg:col-span-2">
            <CollaborationChat
              chatMessages={chatMessages}
              currentRole={currentRole}
              user={user}
              onSendWSMessage={sendNewChatMessage}
              connectionStatus={connectionStatus}
            />
          </div>

        </div>
      </main>

      {/* Aesthetic system margins info footer */}
      <footer className="bg-slate-950 border-t border-slate-900/80 mt-12 py-5 text-center text-[10px] text-slate-500 font-mono flex items-center justify-center gap-1.5">
         <span>&copy; 2026 BRODER PROJECT Co. All rights reserved. Built with Node.js WS Synchronization.</span>
         <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
      </footer>

    </div>
  );
}
