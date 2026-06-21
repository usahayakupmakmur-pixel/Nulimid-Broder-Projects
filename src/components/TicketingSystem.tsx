import React, { useState } from "react";
import { 
  AlertTriangle, 
  MessageSquare, 
  Plus, 
  Check, 
  Mail, 
  Clock, 
  User, 
  Briefcase 
} from "lucide-react";
import { WorkTicket, Project, UserRole } from "../types";

interface TicketingSystemProps {
  tickets: WorkTicket[];
  projects: Project[];
  currentRole: UserRole;
  user: any;
  onAddTicket: (ticket: Partial<WorkTicket>) => void;
  onUpdateTicket: (ticketId: string, update: Partial<WorkTicket>) => void;
  onPostNotification: (title: string, body: string, type: 'task' | 'ticket' | 'project' | 'system') => void;
  onSendEmailUpdate: (to: string, projName: string, titleStr: string, status: string) => void;
}

export const TicketingSystem: React.FC<TicketingSystemProps> = ({
  tickets,
  projects,
  currentRole,
  user,
  onAddTicket,
  onUpdateTicket,
  onPostNotification,
  onSendEmailUpdate
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [projectId, setProjectId] = useState("proj_1");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<WorkTicket["category"]>("Design Revision");
  const [priority, setPriority] = useState<WorkTicket["priority"]>("Medium");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    const matchedProject = projects.find(p => p.id === projectId);
    
    onAddTicket({
      projectId,
      projectName: matchedProject?.name || "NULIMID Broder Projects",
      title,
      description,
      createdBy: user?.displayName || `${currentRole} Client`,
      creatorEmail: user?.email || "client@example.com",
      category,
      priority
    });

    // Fire notifications
    onPostNotification(
      "Client Ticket Lodged",
      `[${category}] ${title} opened for ${matchedProject?.name || "NULIMID Broder Projects"}. Check details.`,
      "ticket"
    );

    // Auto-email team members
    onSendEmailUpdate(
      "operational.team@nulimidbroder.com", 
      matchedProject?.name || "NULIMID Broder Projects", 
      title, 
      "Open"
    );

    setTitle("");
    setDescription("");
    setShowAddForm(false);
  };

  const handleResolveTicket = (ticket: WorkTicket) => {
    onUpdateTicket(ticket.id, { status: "Resolved" });
    
    onPostNotification(
      "Ticket Resolved",
      `${ticket.title} resolved by ${currentRole}`,
      "ticket"
    );

    // If client is real, notify them via true Gmail
    if (ticket.creatorEmail) {
      onSendEmailUpdate(ticket.creatorEmail, ticket.projectName, ticket.title, "Resolved");
    }
  };

  const handleProgressTicket = (ticketId: string) => {
    onUpdateTicket(ticketId, { status: "In Progress" });
  };

  const isClient = currentRole === "Client";
  const isManager = currentRole === "Admin" || currentRole === "Project Manager";

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-orange-600 font-extrabold text-xs uppercase tracking-widest block font-mono">Issue Resolution</span>
          <h3 className="text-base font-extrabold text-slate-900">Ticketing & Design Revisions</h3>
          <p className="text-[10px] text-slate-500 font-bold">Clients track construction and design tweaks with PM actions.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-orange-500 hover:bg-orange-600 font-bold text-xs text-white px-4 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-sm shadow-orange-500/10"
        >
          <Plus className="h-4 w-4" /> Report Issue / Request Revision
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 p-5 rounded-xl space-y-4 max-w-xl shadow-lg">
          <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">Lodge Revision Request</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs text-slate-700 font-bold">
            <div className="md:col-span-2">
              <label className="block text-[10px] text-slate-400 uppercase font-black mb-1">Brief Title / Request Summary:</label>
              <input
                type="text"
                required
                placeholder="e.g. Ubah tataletak AC split di kamar tidur"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-800 font-bold focus:outline-none focus:border-orange-500 transition"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[10px] text-slate-400 uppercase font-black mb-1">Detailed Description of Adjustment:</label>
              <textarea
                required
                placeholder="Deskripsikan material kustom atau keretakan strukur secara mendetil..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-800 focus:outline-none focus:border-orange-500 font-mono text-[11px]"
              />
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 uppercase font-black mb-1">Select Project:</label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-slate-700"
              >
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 uppercase font-black mb-1">Adjustment Category:</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-slate-700"
              >
                <option value="Design Revision">Design Revision</option>
                <option value="Construction Issue">Construction Issue</option>
                <option value="Budget Query">Budget Query</option>
                <option value="Material Delay">Material Delay</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 uppercase font-black mb-1">Urgency / Priority:</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-slate-700"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>

            <div className="flex items-end justify-end">
               <span className="text-[9px] text-orange-600 font-mono font-bold flex items-center gap-1 bg-orange-50 px-2.5 py-1.5 rounded border border-orange-100">
                 <Mail className="h-3 w-3" /> Auto Gmail Alert
               </span>
            </div>
          </div>

          <div className="flex space-x-2 pt-2 justify-end">
            <button
              type="submit"
              className="bg-orange-500 hover:bg-orange-600 text-white font-black text-xs px-4 py-2 rounded transition cursor-pointer"
            >
              Submit Ticket Revisions
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs px-3 py-2 rounded border border-slate-200 transition cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Tickets queue */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {tickets.map((tk) => (
          <div key={tk.id} className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm hover:border-slate-300 transition relative flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start">
                <div className="space-y-0.5">
                  <span className={`text-[9px] font-mono font-black px-2 py-0.5 rounded border ${
                    tk.category === 'Design Revision' ? 'bg-indigo-50 border-indigo-100 text-indigo-700' :
                    tk.category === 'Construction Issue' ? 'bg-rose-50 border-rose-105 text-rose-700' : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}>
                    {tk.category}
                  </span>
                  <h4 className="text-xs font-extrabold text-slate-800 mt-1.5 leading-tight">{tk.title}</h4>
                </div>

                <div className="flex items-center space-x-2">
                  <span className={`text-[9px] font-mono font-black px-1.5 py-0.5 rounded ${
                    tk.priority === 'Urgent' ? 'bg-rose-600 text-white animate-pulse' :
                    tk.priority === 'High' ? 'bg-red-55 border border-red-200 text-red-600' : 'bg-slate-10 sm:border border-slate-200 text-slate-500'
                  }`}>
                    {tk.priority}
                  </span>
                  
                  <span className={`text-[10px] font-black ${
                    tk.status === 'Resolved' ? 'text-emerald-600' :
                    tk.status === 'In Progress' ? 'text-orange-500' : 'text-rose-600 animate-pulse font-extrabold'
                  }`}>
                    ● {tk.status}
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 font-bold mt-3 leading-relaxed whitespace-pre-wrap">
                 {tk.description}
              </p>
            </div>

            {/* Ticket assignment details */}
            <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-[10px] text-slate-500 font-mono font-bold">
              <div className="space-y-0.5">
                <span className="flex items-center gap-1 text-slate-500"><Briefcase className="h-3 w-3 text-slate-400" /> {tk.projectName}</span>
                <span className="flex items-center gap-1 mt-0.5"><User className="h-3 w-3 text-orange-500" /> Submitted: {tk.createdBy} ({tk.creatorEmail})</span>
              </div>
              
              <div className="flex gap-2.5 self-end sm:self-auto">
                {tk.status === "Open" && isManager && (
                   <button
                     onClick={() => handleProgressTicket(tk.id)}
                     className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 rounded border border-slate-200 py-1 transition cursor-pointer"
                   >
                     Inspect Work
                   </button>
                )}

                {tk.status !== "Resolved" && isManager && (
                  <button
                    onClick={() => handleResolveTicket(tk)}
                    className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 font-bold px-2.5 rounded py-1 transition flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="h-3 w-3" /> Approve & Resolve
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
