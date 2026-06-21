import React, { useState } from "react";
import { 
  Plus, 
  Clock, 
  User, 
  CheckCircle2, 
  AlertCircle,
  TrendingDown,
  Check,
  CheckSquare
} from "lucide-react";
import { ProjectTask, TaskStatus, UserRole, Project } from "../types";

interface TaskBoardProps {
  tasks: ProjectTask[];
  projects: Project[];
  currentRole: UserRole;
  onAddTask: (task: Partial<ProjectTask>) => void;
  onUpdateTask: (taskId: string, update: Partial<ProjectTask>) => void;
}

const COLUMNS: { id: TaskStatus; label: string; color: string }[] = [
  { id: "Todo", label: "To Do / Backlog", color: "border-slate-200 bg-slate-50/70" },
  { id: "In Progress", label: "In Production / Active", color: "border-orange-100 bg-orange-50/20" },
  { id: "In Review", label: "Client Revision Review", color: "border-amber-100 bg-amber-50/20" },
  { id: "Done", label: "Approved / Completed", color: "border-emerald-100 bg-emerald-50/20" }
];

export const TaskBoard: React.FC<TaskBoardProps> = ({
  tasks,
  projects,
  currentRole,
  onAddTask,
  onUpdateTask
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [projectId, setProjectId] = useState("proj_1");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignedTo, setAssignedTo] = useState("Rian (Carpenter/Producer)");
  const [assignedRole, setAssignedRole] = useState<UserRole>("Carpenter/Producer");
  const [dueDate, setDueDate] = useState("2026-06-25");
  const [priority, setPriority] = useState<"Low" | "Medium" | "High">("Medium");
  const [durationDays, setDurationDays] = useState(3);

  // Drag over states to style active drop target
  const [draggedOverCol, setDraggedOverCol] = useState<string | null>(null);

  // RBAC permission: Carpenter/Producer can only move tasks to "In Review", Admin/PM can do everything.
  const canCreateTask = currentRole === "Admin" || currentRole === "Project Manager" || currentRole === "Designer";

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    onAddTask({
      projectId,
      title,
      description,
      assignedTo,
      assignedToRole: assignedRole,
      status: "Todo",
      dueDate,
      priority,
      syncedToGoogleTasks: false,
      progress: 0,
      durationDays: Number(durationDays)
    });

    setTitle("");
    setDescription("");
    setDurationDays(3);
    setShowAddForm(false);
  };

  const moveTask = (taskId: string, newStatus: TaskStatus) => {
    let defProg = 0;
    if (newStatus === "Todo") defProg = 0;
    else if (newStatus === "In Progress") defProg = 50;
    else if (newStatus === "In Review") defProg = 90;
    else if (newStatus === "Done") defProg = 100;
    onUpdateTask(taskId, { status: newStatus, progress: defProg });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-orange-600 font-extrabold text-xs uppercase tracking-widest block font-mono">Operations Checklist</span>
          <h3 className="text-base font-extrabold text-slate-900">Active Operational Task Matrix</h3>
          <p className="text-[10px] text-slate-500 font-bold">Team actions synced in real-time. Role: <b className="text-orange-600">{currentRole}</b></p>
        </div>
        {canCreateTask && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-orange-500 hover:bg-orange-600 font-bold text-xs text-white px-4 py-2 rounded-xl transition flex items-center gap-1 cursor-pointer shadow-sm shadow-orange-500/10"
          >
            <Plus className="h-4 w-4" /> Create Studio Task
          </button>
        )}
      </div>

      {showAddForm && (
        <form onSubmit={handleCreateTask} className="bg-white border border-slate-200 p-5 rounded-xl space-y-4 max-w-xl shadow-lg">
          <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">Add New Construction/Interior Task</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs text-slate-700 font-bold">
            <div className="md:col-span-2">
              <label className="block text-[10px] text-slate-400 uppercase font-black mb-1">Task Name:</label>
              <input
                type="text"
                required
                placeholder="e.g. Pasang Frame HPL Master Wardrobe"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-800 focus:outline-none focus:border-orange-500 font-bold"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[10px] text-slate-400 uppercase font-black mb-1">Detail Instructions:</label>
              <textarea
                placeholder="Spesifikasi ukuran plywood, kode finishing HPL, laci kustom..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-800 focus:outline-none focus:border-orange-500 font-mono text-[11px]"
              />
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 uppercase font-black mb-1">Assigned Project:</label>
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
              <label className="block text-[10px] text-slate-400 uppercase font-black mb-1">Worker/Recipient Name:</label>
              <input
                type="text"
                placeholder="Rian (Carpenter), Anya (Designer)"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-1.5 text-slate-700"
              />
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 uppercase font-black mb-1">Recipient Role:</label>
              <select
                value={assignedRole}
                onChange={(e) => setAssignedRole(e.target.value as UserRole)}
                className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-slate-700"
              >
                <option value="Admin">Admin</option>
                <option value="Designer">Designer</option>
                <option value="Project Manager">Project Manager</option>
                <option value="Carpenter/Producer">Carpenter/Producer</option>
                <option value="Client">Client</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 uppercase font-black mb-1">Priority Alert:</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-slate-700"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 uppercase font-black mb-1">Target Due Date:</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-1.5 text-slate-700 font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 uppercase font-black mb-1">Duration (Days):</label>
              <input
                type="number"
                min="1"
                max="90"
                value={durationDays}
                onChange={(e) => setDurationDays(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-slate-750 font-mono font-bold"
              />
            </div>
            
            <div className="flex items-end justify-end">
               <span className="text-[9px] text-orange-600 font-mono font-bold flex items-center gap-1 bg-orange-50 px-2.5 py-1.5 rounded border border-orange-100">
                 <CheckSquare className="h-3 w-3" /> Inc. G-Tasks Auto-Sync
               </span>
            </div>
          </div>

          <div className="flex space-x-2 pt-2 justify-end">
            <button
              type="submit"
              className="bg-orange-500 hover:bg-orange-600 text-white font-black text-xs px-4 py-2 rounded transition cursor-pointer"
            >
              Add Project Task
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

      {/* Kanban Board Columns layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {COLUMNS.map((col) => {
          const colTasks = tasks.filter(t => t.status === col.id);
          const isOver = draggedOverCol === col.id;
          return (
            <div 
              key={col.id} 
              onDragOver={(e) => {
                e.preventDefault();
                setDraggedOverCol(col.id);
              }}
              onDragLeave={() => {
                setDraggedOverCol(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setDraggedOverCol(null);
                const taskId = e.dataTransfer.getData("text/plain");
                if (taskId) {
                  let defProg = 0;
                  if (col.id === "Todo") defProg = 0;
                  else if (col.id === "In Progress") defProg = 50;
                  else if (col.id === "In Review") defProg = 90;
                  else if (col.id === "Done") defProg = 100;
                  
                  const targetTask = tasks.find(t => t.id === taskId);
                  const currentProg = targetTask?.progress || 0;
                  const nextProg = col.id === "Done" ? 100 : col.id === "Todo" ? 0 : (currentProg === 0 || currentProg === 100) ? defProg : currentProg;
                  onUpdateTask(taskId, { status: col.id, progress: nextProg });
                }
              }}
              className={`p-4 rounded-xl border flex flex-col justify-between min-h-[400px] transition-all duration-200 ${
                isOver ? "ring-2 ring-orange-500 scale-[1.01] bg-orange-50/10 shadow-md" : ""
              } ${col.color}`}
            >
              <div>
                <div className="flex justify-between items-center mb-4 pb-1 border-b border-slate-100">
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                    {col.label}
                  </h4>
                  <span className="text-[10px] font-mono bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-600 font-bold font-mono">
                    {colTasks.length}
                  </span>
                </div>
 
                <div className="space-y-3">
                  {colTasks.length === 0 ? (
                    <p className="text-[10px] text-slate-400 font-bold text-center py-8">No tasks in this stage</p>
                  ) : (
                    colTasks.map((task) => {
                      const associatedProj = projects.find(p => p.id === task.projectId);
                      const currentProgress = task.progress ?? (task.status === 'Done' ? 100 : task.status === 'In Review' ? 90 : task.status === 'In Progress' ? 50 : 0);
                      return (
                        <div 
                          key={task.id}
                          draggable={true}
                          onDragStart={(e) => {
                            e.dataTransfer.setData("text/plain", task.id);
                          }}
                          className="bg-white p-3.5 rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-sm transition shadow-sm relative overflow-hidden group cursor-grab active:cursor-grabbing"
                        >
                          {/* Priority indicator bar */}
                          <div className={`absolute top-0 left-0 w-1 h-full ${
                            task.priority === 'High' ? 'bg-rose-500' :
                            task.priority === 'Medium' ? 'bg-amber-400' : 'bg-slate-300'
                          }`} />
                          
                          <div className="space-y-1.5 pl-1.5">
                            {/* Project Name tag */}
                            <span className="text-[9px] text-slate-450 font-black uppercase tracking-wider block truncate">
                              {associatedProj?.name || "NULIMID Broder Projects"}
                            </span>
                            
                            <h5 className="text-[11px] font-bold text-slate-850 group-hover:text-orange-655 transition leading-snug">
                              {task.title}
                            </h5>
                            
                            {task.description && (
                              <p className="text-[10px] text-slate-500 font-sans leading-relaxed line-clamp-2 font-bold mb-1">
                                {task.description}
                              </p>
                            )}

                            {/* Task Progress & Adjustable Slider */}
                            <div className="mt-2.5 pt-1.5 border-t border-slate-50 space-y-1">
                              <div className="flex justify-between items-center text-[9px] font-mono font-bold">
                                <span className="text-slate-400 uppercase tracking-wide">COMPLETION:</span>
                                <span className="text-orange-600 font-black bg-orange-50 px-1 py-0.2 rounded border border-orange-100/30">
                                  {currentProgress}%
                                </span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <input
                                  type="range"
                                  min="0"
                                  max="100"
                                  step="5"
                                  value={currentProgress}
                                  onChange={(e) => {
                                    const val = Number(e.target.value);
                                    let calculatedStatus = task.status;
                                    if (val === 100) calculatedStatus = "Done";
                                    else if (val === 0) calculatedStatus = "Todo";
                                    else if (val >= 90) calculatedStatus = "In Review";
                                    else if (task.status === "Todo" || task.status === "Done") calculatedStatus = "In Progress";
                                    onUpdateTask(task.id, { progress: val, status: calculatedStatus });
                                  }}
                                  className="w-full accent-orange-500 h-1 bg-slate-100 rounded-lg cursor-pointer"
                                  title="Slide to update task completion percentage"
                                />
                              </div>
                              <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                                <div 
                                  className="bg-orange-500 h-1 rounded-full transition-all duration-300"
                                  style={{ width: `${currentProgress}%` }}
                                />
                              </div>
                            </div>
 
                            {/* Worker assignment */}
                            <div className="flex items-center justify-between text-[9px] mt-2.5 text-slate-500 font-bold border-t border-slate-100 pt-2 font-mono">
                              <span className="flex items-center gap-1 truncate max-w-[120px]">
                                <User className="h-2.5 w-2.5 text-orange-500" />
                                {task.assignedTo}
                              </span>
                              <span className="flex items-center gap-1 truncate text-slate-450">
                                <Clock className="h-2.5 w-2.5 text-slate-400" />
                                {task.dueDate}
                              </span>
                            </div>

                            {task.durationDays && (
                              <div className="text-[8.5px] text-slate-400 font-mono flex items-center gap-1">
                                <span>Est. Duration:</span>
                                <span className="text-slate-600 font-bold">{task.durationDays} Days</span>
                              </div>
                            )}
 
                            {/* Fast Action Column movement controls (RBAC restricted) */}
                            <div className="mt-2.5 pt-2 border-t border-slate-105 flex flex-wrap gap-1">
                              {col.id !== "Todo" && (
                                <button
                                  onClick={() => {
                                    const prevStatus = col.id === "In Progress" ? "Todo" : col.id === "In Review" ? "In Progress" : "In Review";
                                    moveTask(task.id, prevStatus);
                                  }}
                                  className="text-[9px] bg-slate-50 hover:bg-slate-100 text-slate-550 border border-slate-200 px-1.5 py-0.5 rounded transition font-bold shadow-xs cursor-pointer"
                                >
                                  🡰 Back
                                </button>
                              )}
                              
                              {col.id !== "Done" && (
                                <button
                                  onClick={() => {
                                    const nextStatus = col.id === "Todo" ? "In Progress" : col.id === "In Progress" ? "In Review" : "Done";
                                    moveTask(task.id, nextStatus);
                                  }}
                                  className="text-[9px] bg-orange-50 hover:bg-orange-100/80 text-orange-600 border border-orange-100 px-1.5 py-0.5 rounded font-black transition flex-1 text-center cursor-pointer shadow-xs"
                                >
                                  {col.id === "In Review" ? "Approve ✓" : "Advance 🡲"}
                                </button>
                              )}
                            </div>
 
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
