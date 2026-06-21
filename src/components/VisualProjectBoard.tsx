import React, { useState } from "react";
import { 
  Lock, 
  Layers, 
  Clock, 
  User, 
  MapPin, 
  Plus, 
  FileText, 
  CheckCircle2, 
  Image, 
  MessageCircleOff,
  Video,
  Share2,
  Tv,
  PenTool,
  Check
} from "lucide-react";
import { Project, ProgressPhase, UserRole } from "../types";

interface VisualProjectBoardProps {
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  currentRole: UserRole;
  onUpdateProject: (proj: Project) => void;
  onPostNotification: (title: string, body: string, type: 'task' | 'ticket' | 'project' | 'system') => void;
  onGenerateDocSpec: (pName: string, desc: string, phases: ProgressPhase[]) => void;
  onGenerateMeetingLink: (summary: string) => void;
  onSendEmailUpdate: (to: string, projName: string, phaseName: string, progress: number) => void;
}

export const VisualProjectBoard: React.FC<VisualProjectBoardProps> = ({
  projects,
  setProjects,
  currentRole,
  onUpdateProject,
  onPostNotification,
  onGenerateDocSpec,
  onGenerateMeetingLink,
  onSendEmailUpdate
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>("proj_1");
  const [activeTab, setActiveTab3D] = useState<'blueprint' | 'render' | 'photo'>('render');
  const [editingPhaseId, setEditingPhaseId] = useState<string | null>(null);
  const [tempProgress, setTempProgress] = useState<number>(0);
  const [tempNotes, setTempNotes] = useState<string>("");

  const selectedProj = projects.find(p => p.id === selectedProjectId) || projects[0];

  // RBAC permissions guard
  const canModifyProgress = currentRole === "Admin" || currentRole === "Project Manager" || currentRole === "Designer";

  const handleUpdatePhase = (phaseId: string) => {
    if (!selectedProj) return;
    
    // Find phase
    const updatedPhases = selectedProj.phases.map((ph) => {
      if (ph.id === phaseId) {
        const status = tempProgress === 100 ? "Completed" : tempProgress > 0 ? "Ongoing" : "Pending";
        return {
          ...ph,
          progress: tempProgress,
          status,
          notes: tempNotes,
          lastUpdated: new Date().toISOString().split('T')[0],
          updatedBy: `${currentRole} User`
        } as ProgressPhase;
      }
      return ph;
    });

    const updatedProj = {
      ...selectedProj,
      phases: updatedPhases
    };

    onUpdateProject(updatedProj);
    setEditingPhaseId(null);

    // Notify other connected clients via WS and post a workspace alert
    const targetPhase = selectedProj.phases.find(ph => ph.id === phaseId);
    onPostNotification(
      "Visual Milestone Updated",
      `${selectedProj.name} - ${targetPhase?.name} update to ${tempProgress}% by ${currentRole}`,
      "project"
    );

    // If client email exists, offer to dispatch true Gmail warning
    if (selectedProj.clientEmail) {
      onSendEmailUpdate(selectedProj.clientEmail, selectedProj.name, targetPhase?.name || "Milestone", tempProgress);
    }
  };

  const startEditPhase = (phase: ProgressPhase) => {
    setEditingPhaseId(phase.id);
    setTempProgress(phase.progress);
    setTempNotes(phase.notes || "");
  };

  // Mock Blueprint and render layouts visual references for 'Broder Project' Interior/Architecture drafts
  const blueprintImages = {
    proj_1: {
      blueprint: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&q=80&w=600", // technical plan view image
      render: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=600", // lavish luxury interior image
      photo: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&q=80&w=600" // active dust field construction
    },
    proj_2: {
      blueprint: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&q=80&w=600", // architectural blueprint
      render: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&q=80&w=600", // luxury villa exterior
      photo: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=600" // active foundation pouring
    }
  };

  const images = (blueprintImages as any)[selectedProj?.id] || blueprintImages.proj_1;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Selector & visual canvas card (Lg: col-span-2) */}
      <div className="space-y-4 lg:col-span-2">
        {/* Project select bar */}
        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm flex items-center justify-between">
          <div>
            <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider block mb-1">Select Project Workspace</label>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="bg-slate-50 text-slate-800 font-bold text-xs rounded-lg border border-slate-200 px-3 py-1.5 focus:outline-none focus:border-orange-500 transition cursor-pointer font-sans"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.category})
                </option>
              ))}
            </select>
          </div>
          <div className="text-right">
             <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">Client Contact</span>
             <span className="text-xs font-black text-slate-800">{selectedProj?.clientName}</span>
          </div>
        </div>

        {/* Visual Live CAD Blueprint and Render board */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/75">
            <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
              <Tv className="h-4 w-4 text-orange-500" />
              Live Design Layout & Progress Stage Visualizer
            </span>
            <div className="bg-slate-100 p-1 rounded-md border border-slate-200 flex">
              {[
                { id: 'blueprint', label: 'CAD Blueprint' },
                { id: 'render', label: '3D Render' },
                { id: 'photo', label: 'Site Cam' }
              ].map((bTab) => (
                <button
                  key={bTab.id}
                  onClick={() => setActiveTab3D(bTab.id as any)}
                  className={`px-2.5 py-1 text-[9px] font-extrabold rounded-md transition ${
                    activeTab === bTab.id 
                      ? "bg-white text-orange-650 shadow-sm border border-slate-200/50" 
                      : "text-slate-500 hover:text-slate-850"
                  }`}
                >
                  {bTab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative aspect-video bg-slate-100 flex items-center justify-center p-2">
            {/* Real visual placeholder with elegant label overlays */}
            <img 
              src={images[activeTab]} 
              alt="stage visual" 
              className="h-full w-full object-cover rounded-lg border border-slate-200"
              referrerPolicy="no-referrer"
            />
            {/* HUD element overlay */}
            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur border border-slate-200 p-2.5 rounded-lg text-[9px] space-y-1 text-slate-700 shadow-sm">
               <p className="font-extrabold flex items-center gap-1 text-slate-900"><span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" /> Live Telemetry</p>
               <p className="font-mono text-slate-400 font-bold">Node: BSD_WORKPLACE_W1</p>
            </div>
            
            <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur border border-orange-100 px-3 py-1 rounded-lg text-[10px] font-bold text-center shadow-sm">
              <span className="text-[8px] text-slate-400 uppercase tracking-widest block font-bold">Project Stage</span>
              <span className="text-orange-600 font-extrabold">{selectedProj?.phases.find(ph => ph.status === 'Ongoing')?.name || "Completed Stage"}</span>
            </div>
          </div>
          
          <div className="p-4 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex flex-col md:flex-row justify-between items-center gap-2">
            <span>Visual validation is shared live with client inbox <b className="text-slate-700">{selectedProj?.clientEmail}</b> for granular transparency.</span>
            <div className="flex gap-2">
              <button 
                onClick={() => onGenerateDocSpec(selectedProj.name, selectedProj.category, selectedProj.phases)}
                className="bg-orange-50 hover:bg-orange-100 border border-orange-200 px-3 py-1.5 rounded-md text-[10px] font-bold text-orange-655 transition flex items-center gap-1 cursor-pointer text-orange-700 shadow-sm"
              >
                <FileText className="h-3 w-3" /> Sync Doc Spec
              </button>
              <button 
                onClick={() => onGenerateMeetingLink(`Site Evaluation: ${selectedProj.name}`)}
                className="bg-slate-100 hover:bg-slate-200 border border-slate-200 px-3 py-1.5 rounded-md text-[10px] font-bold text-slate-700 transition flex items-center gap-1 cursor-pointer shadow-sm"
              >
                <Video className="h-3 w-3 font-bold" /> Connect G-Meet
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Granular Renovation Phases details checklist slider (Col-span-1) */}
      <div className="space-y-4">
        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5 uppercase tracking-wide">
              <Layers className="h-4 w-4 text-orange-500" />
              Renovation Timeline
            </h4>
            <span className="text-[9px] bg-slate-50 border border-slate-200 text-slate-500 font-mono font-bold px-2 py-0.5 rounded">
              {selectedProj?.phases.length} Phases
            </span>
          </div>

          <div className="space-y-3">
            {selectedProj?.phases.map((phase, index) => {
              const isEditing = editingPhaseId === phase.id;
              return (
                <div 
                  key={phase.id} 
                  className={`p-3 rounded-lg border transition ${
                    phase.status === 'Completed' ? 'bg-emerald-50/50 border-emerald-250' :
                    phase.status === 'Ongoing' ? 'bg-orange-50/50 border-orange-200 ring-1 ring-orange-500/10' : 'bg-slate-50/55 border-slate-150'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-start space-x-2">
                      <div className="mt-0.5">
                        {phase.status === 'Completed' ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <div className={`h-3 w-3 rounded-full border mt-0.5 ${
                            phase.status === 'Ongoing' ? 'border-orange-500 animate-pulse bg-orange-400/55' : 'border-slate-300 bg-white'
                          }`} />
                        )}
                      </div>
                      <div>
                        <h5 className="text-[11px] font-bold text-slate-800 leading-tight">
                          {index + 1}. {phase.name}
                        </h5>
                        <p className="text-[9px] text-slate-450 font-bold mt-0.5">{phase.description}</p>
                      </div>
                    </div>
                    <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      phase.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' :
                      phase.status === 'Ongoing' ? 'bg-orange-100 text-orange-600' : 'bg-slate-200 text-slate-500'
                    }`}>
                      {phase.progress}%
                    </span>
                  </div>

                  {phase.notes && (
                    <div className="mt-2 bg-white/70 px-2 py-1.5 rounded border border-slate-150 text-[10px] text-slate-500 font-mono">
                      <b className="text-slate-700 font-bold">Notes:</b> {phase.notes}
                    </div>
                  )}

                  {/* Slider Adjuster for PM Roles */}
                  {isEditing ? (
                    <div className="mt-3 pt-3 border-t border-slate-100 space-y-2.5">
                      <div>
                        <label className="text-[10px] font-bold text-slate-600 flex justify-between">
                          <span>Set Progress:</span>
                          <span className="font-mono text-orange-600">{tempProgress}%</span>
                        </label>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={tempProgress}
                          onChange={(e) => setTempProgress(Number(e.target.value))}
                          className="w-full accent-orange-500 h-1 bg-slate-200 rounded-lg cursor-pointer"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-1">Update Progress Log:</label>
                        <textarea
                          rows={1}
                          placeholder="Teak wood paneling selected..."
                          value={tempNotes}
                          onChange={(e) => setTempNotes(e.target.value)}
                          className="w-full text-[10px] bg-white border border-slate-250 rounded p-1 text-slate-800 focus:outline-none focus:border-orange-500 font-mono"
                        />
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleUpdatePhase(phase.id)}
                          className="flex-1 bg-orange-500 hover:bg-orange-600 font-black text-[10px] text-white py-1.5 rounded transition flex items-center justify-center gap-1 cursor-pointer shadow-sm shadow-orange-500/10"
                        >
                          <Check className="h-3 w-3 font-bold" /> Save Progress
                        </button>
                        <button
                          onClick={() => setEditingPhaseId(null)}
                          className="px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-650 text-[10.5px] py-1.5 rounded transition cursor-pointer font-bold border border-slate-200"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    canModifyProgress && (
                      <button
                        onClick={() => startEditPhase(phase)}
                        className="mt-2.5 w-full bg-slate-100 hover:bg-slate-200 border border-slate-200 font-bold text-[9px] text-slate-700 py-1 rounded transition flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <PenTool className="h-2.5 w-2.5 text-orange-500" /> Adjust Stage Progress
                      </button>
                    )
                  )}

                  <div className="mt-1 flex justify-between text-[8px] text-slate-400 font-bold font-mono">
                    <span>Updated: {phase.lastUpdated}</span>
                    <span>By: {phase.updatedBy}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

    </div>
  );
};
