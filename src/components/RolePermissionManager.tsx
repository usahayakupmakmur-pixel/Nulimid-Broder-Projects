import React from "react";
import { 
  ShieldAlert, 
  Check, 
  Lock, 
  Layers, 
  Users, 
  BadgeHelp 
} from "lucide-react";
import { UserRole } from "../types";

interface RolePermissionManagerProps {
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
}

interface RoleConfig {
  role: UserRole;
  description: string;
  scopeAllowed: string[];
}

const ROLES_CONFIG: RoleConfig[] = [
  {
    role: "Admin",
    description: "Kekuasaan operasional penuh, mencakup otorisasi anggaran, delegasi tugas arsitek/tukang, serta sinkronisasi workspace utama.",
    scopeAllowed: [
      "View Visual Timelines",
      "Lodge Revisions/Tickets",
      "Assign & Create Tasks",
      "Update Stage Progress Bars",
      "Full API Workspace Read/Write",
      "Configure Permissions"
    ]
  },
  {
    role: "Designer",
    description: "Fokus pada gambar CAD, mood board, pengerjaan presentasi Google Slides, dan modifikasi spesifikasi Google Docs.",
    scopeAllowed: [
      "View Visual Timelines",
      "Lodge Revisions/Tickets",
      "Update Stage Progress Bars",
      "Sync Slide Moodboards",
      "Workspace Docs/Slides Access"
    ]
  },
  {
    role: "Project Manager",
    description: "Mengawasi kemajuan renovasi di lapangan, mengamati umpan CCTV cam feed lokasi, dan menyetujui detail material.",
    scopeAllowed: [
      "View Visual Timelines",
      "Assign & Create Tasks",
      "Update Stage Progress Bars",
      "Google Calendar & Meet Generation",
      "Resolve Client Tickets"
    ]
  },
  {
    role: "Carpenter/Producer",
    description: "Fabrikasi mebel di workshop bsd jaya, menggergaji kayu, pelapisan Veneer, dan me-laporkan pengerjaan struktur.",
    scopeAllowed: [
      "View Visual Timelines",
      "Inspect Plywood Tasks",
      "Update Carpentry Stage Only",
      "Report Material Delays"
    ]
  },
  {
    role: "Client",
    description: "Klien pemilik apartemen/villa yang memantau setiap tahapan secara visual demi transparansi pengerjaan dan anggaran terperinci.",
    scopeAllowed: [
      "View Visual Timelines",
      "Lodge Revisions/Tickets",
      "Upload Feedback Surveys",
      "Read Sheet Budget items"
    ]
  }
];

export const RolePermissionManager: React.FC<RolePermissionManagerProps> = ({
  currentRole,
  setCurrentRole
}) => {
  return (
    <div className="space-y-6">
      <div>
        <span className="text-orange-600 font-bold text-xs uppercase tracking-widest block font-mono">Control Matrix</span>
        <h3 className="text-base font-extrabold text-slate-900">Granular User Permission Levels (RBAC)</h3>
        <p className="text-[10px] text-slate-500 font-bold">Pilih peran uji coba di bawah untuk beralih perspektif UI operasional secara otomatis.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {ROLES_CONFIG.map((cfg) => {
          const isActive = currentRole === cfg.role;
          return (
            <button
              id={`role-block-${cfg.role}`}
              key={cfg.role}
              onClick={() => setCurrentRole(cfg.role)}
              className={`p-4 rounded-xl border text-left transition duration-200 cursor-pointer flex flex-col justify-between min-h-[180px] ${
                isActive 
                  ? "bg-white border-orange-500 shadow-md ring-1 ring-orange-500/20" 
                  : "bg-slate-50 border-slate-205 hover:border-slate-300 hover:bg-slate-100/60"
              }`}
            >
              <div>
                <span className={`h-2.5 w-2.5 rounded-full inline-block ${
                  cfg.role === 'Admin' ? 'bg-indigo-500' :
                  cfg.role === 'Project Manager' ? 'bg-sky-500' :
                  cfg.role === 'Designer' ? 'bg-teal-500' :
                  cfg.role === 'Carpenter/Producer' ? 'bg-amber-500' : 'bg-rose-500'
                }`} />
                <h4 className="text-xs font-black text-slate-800 mt-1.5">{cfg.role}</h4>
                <p className="text-[10.5px] text-slate-500 mt-1 leading-snug font-bold line-clamp-4">
                  {cfg.description}
                </p>
              </div>

              {isActive ? (
                <span className="text-[10px] text-orange-600 font-bold flex items-center gap-1.5 border-t border-slate-100 pt-2.5">
                   <Check className="h-3.5 w-3.5 text-emerald-600 font-bold" /> Currently Active View
                </span>
              ) : (
                <span className="text-[9px] text-slate-400 font-bold block pt-2.5">
                   Click to emulate role
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Permissions Detailed Checklist list */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
          <Lock className="h-4 w-4 text-orange-500" />
          Active Security Scopes Allowed
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {ROLES_CONFIG.find(c => c.role === currentRole)?.scopeAllowed.map((scope, i) => (
            <div key={i} className="bg-slate-50 px-3.5 py-3 rounded-lg border border-slate-200 flex items-center space-x-2.5 text-xs font-bold text-slate-700">
              <div className="bg-emerald-50 p-1 rounded font-bold text-emerald-600">
                <Check className="h-3.5 w-3.5 font-bold" />
              </div>
              <span>{scope}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
