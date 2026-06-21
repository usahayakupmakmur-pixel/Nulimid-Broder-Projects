import React, { useState } from "react";
import { 
  Building2, 
  Bell, 
  ShieldAlert, 
  User as UserIcon, 
  LogOut,
  Sparkles,
  RefreshCw,
  Users,
  Settings
} from "lucide-react";
import { UserRole, WorkspaceNotification } from "../types";

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  user: any;
  onLogout: () => void;
  onLogin: () => void;
  isLoggingIn: boolean;
  notifications: WorkspaceNotification[];
  onMarkNotificationsRead: () => void;
  connectionStatus: "connected" | "disconnected" | "connecting";
}

const ROLES: UserRole[] = ["Admin", "Designer", "Project Manager", "Client", "Carpenter/Producer"];

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  setActiveTab,
  currentRole,
  setCurrentRole,
  user,
  onLogout,
  onLogin,
  isLoggingIn,
  notifications,
  onMarkNotificationsRead,
  connectionStatus
}) => {
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showPrefPanel, setShowPrefPanel] = useState(false);
  
  const [notifPrefs, setNotifPrefs] = useState(() => {
    try {
      const stored = localStorage.getItem("notif_prefs");
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return {
      onTaskAssign: true,
      onStatusUpdate: true,
      onDeadlineApproaching: true,
      onFormsResponse: true,
      onMeetUpdate: true
    };
  });

  const savePrefs = (newPrefs: typeof notifPrefs) => {
    setNotifPrefs(newPrefs);
    try {
      localStorage.setItem("notif_prefs", JSON.stringify(newPrefs));
    } catch(e) {}
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const tabItems = [
    { id: "overview", label: "Dashboard", badge: null },
    { id: "projects", label: "Visual Progress Tracker", badge: null },
    { id: "tasks", label: "Task List (Kanban)", badge: null },
    { id: "inventory", label: "Logistics, Warehouses & BAST", badge: "Gudang" },
    { id: "accounting", label: "RAB, AHS & Accounting", badge: "RAB" },
    { id: "tickets", label: "Ticketing & Revisions", badge: null },
    { id: "workspace", label: "Google Workspace Hub", badge: "11 APIs" },
    { id: "rbac", label: "Role & Permissions Config", badge: "RBAC" }
  ];

  return (
    <nav id="app-nav" className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Brand / Workspace Group */}
          <div className="flex items-center space-x-3">
            <div className="bg-orange-500 p-2 rounded-lg text-white shadow-sm shadow-orange-500/20">
              <Building2 className="h-5 w-5" id="brand-logo" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-slate-900 flex items-center gap-1.5">
                NULIMID <span className="text-[10px] bg-orange-50 px-2 py-0.5 rounded text-orange-600 font-mono font-bold">BRODER PROJECTS</span>
              </span>
              <p className="text-[9px] text-slate-400 tracking-wider font-extrabold uppercase">OPERATIONAL COMMAND CENTER</p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center space-x-1">
            {tabItems.map((tab) => (
              <button
                id={`tab-btn-${tab.id}`}
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all duration-150 cursor-pointer relative ${
                  activeTab === tab.id
                    ? "bg-slate-100 text-slate-900 border border-slate-200 shadow-sm"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                {tab.label}
                {tab.badge && (
                  <span className="absolute -top-1.5 -right-1 text-[8px] bg-orange-500 text-white font-mono font-bold rounded-full px-1.5 py-0.2 select-none">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* User Controls & Integrations State */}
          <div className="flex items-center space-x-3">
            {/* Live Synchronizer connection light */}
            <div className="flex items-center space-x-1 bg-slate-50 px-2 rounded-md text-[10px] border border-slate-200 font-mono font-bold">
              <span className={`h-1.5 w-1.5 rounded-full ${
                connectionStatus === "connected" ? "bg-emerald-500 animate-pulse" :
                connectionStatus === "connecting" ? "bg-amber-400 animate-spin" : "bg-rose-500"
              }`} />
              <span className="text-slate-600">
                {connectionStatus === "connected" ? "Live Sync" :
                 connectionStatus === "connecting" ? "Connecting" : "Offline"}
              </span>
            </div>

            {/* Quick Role Toggle (RBAC Testing Sandbox) */}
            <div className="relative">
              <button
                id="role-switch-trigger"
                onClick={() => setShowRoleDropdown(!showRoleDropdown)}
                className="flex items-center space-x-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 px-2.5 py-1.5 rounded-lg text-xs font-bold border border-slate-200 transition"
              >
                <Users className="h-3.5 w-3.5 text-orange-500" />
                <span>Role: {currentRole}</span>
              </button>
              
              {showRoleDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-lg py-1 z-50">
                  <div className="px-3 py-1.5 border-b border-slate-100 text-[9px] text-slate-400 uppercase font-black tracking-wider">
                    Client & Team Perspective
                  </div>
                  {ROLES.map((role) => (
                    <button
                      key={role}
                      onClick={() => {
                        setCurrentRole(role);
                        setShowRoleDropdown(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs font-semibold flex items-center justify-between hover:bg-slate-55 ${
                        currentRole === role ? "text-orange-600 bg-orange-50" : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {role}
                      {currentRole === role && <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications Trigger */}
            <div className="relative">
              <button
                id="notification-bell"
                onClick={() => {
                  setShowNotificationDropdown(!showNotificationDropdown);
                  if (!showNotificationDropdown && unreadCount > 0) {
                    onMarkNotificationsRead();
                  }
                }}
                className="bg-slate-50 hover:bg-slate-100 p-2 rounded-lg text-slate-600 hover:text-slate-900 cursor-pointer relative transition border border-slate-200"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 bg-orange-500 font-mono text-[9px] text-white flex items-center justify-center rounded-full">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotificationDropdown && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-xl py-1 z-50 text-xs text-slate-700">
                  <div className="p-3 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-xl">
                    <span 
                      className="font-bold text-slate-800 flex items-center gap-1.5 cursor-pointer hover:text-orange-600 transition" 
                      onClick={() => setShowPrefPanel(!showPrefPanel)}
                    >
                      {showPrefPanel ? <Settings className="h-3.5 w-3.5 text-orange-500 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 text-orange-500" />}
                      {showPrefPanel ? "Notification Prefs" : "WS Workspace Updates"}
                    </span>
                    <div className="flex items-center space-x-2">
                      <button 
                        type="button"
                        onClick={() => setShowPrefPanel(!showPrefPanel)}
                        className={`text-[9px] uppercase font-mono font-black border transition px-1.5 py-0.5 rounded flex items-center gap-1 cursor-pointer ${
                          showPrefPanel 
                            ? "bg-orange-500 text-white border-orange-500 shadow-xs" 
                            : "bg-white text-slate-500 hover:text-slate-750 border-slate-200"
                        }`}
                        title="Configure custom notification settings"
                      >
                         ⚙ Config
                      </button>
                      
                      {!showPrefPanel && (
                        <button 
                          onClick={() => {
                            onMarkNotificationsRead();
                            setShowNotificationDropdown(false);
                          }}
                          className="text-orange-650 hover:text-orange-700 font-black text-[9px] font-mono tracking-tight"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  {showPrefPanel ? (
                    <div className="p-4 space-y-3.5 bg-white rounded-b-xl">
                      <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest border-b pb-1">Real-time alerts setup</p>
                      
                      <div className="space-y-3.5 text-[11px] text-slate-700 max-h-72 overflow-y-auto pr-1">
                        <label className="flex items-start gap-2.5 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={notifPrefs.onTaskAssign}
                            onChange={(e) => savePrefs({ ...notifPrefs, onTaskAssign: e.target.checked })}
                            className="mt-0.5 accent-orange-500 rounded border-slate-300" 
                          />
                          <div>
                            <span className="font-bold block text-slate-800 leading-tight">New Task Assignments</span>
                            <span className="text-[9.5px] text-slate-450 font-normal leading-normal">Alert when a client or project manager drafts tasks for your role.</span>
                          </div>
                        </label>

                        <label className="flex items-start gap-2.5 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={notifPrefs.onStatusUpdate}
                            onChange={(e) => savePrefs({ ...notifPrefs, onStatusUpdate: e.target.checked })}
                            className="mt-0.5 accent-orange-500 rounded border-slate-300" 
                          />
                          <div>
                            <span className="font-bold block text-slate-800 leading-tight">Renovation Project Status</span>
                            <span className="text-[9.5px] text-slate-450 font-normal leading-normal">Granular alerts when 3D renders, CAD Blueprints, or live timelines alter.</span>
                          </div>
                        </label>

                        <label className="flex items-start gap-2.5 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={notifPrefs.onDeadlineApproaching}
                            onChange={(e) => savePrefs({ ...notifPrefs, onDeadlineApproaching: e.target.checked })}
                            className="mt-0.5 accent-orange-500 rounded border-slate-300" 
                          />
                          <div>
                            <span className="font-bold block text-slate-800 leading-tight">Approaching Deadlines</span>
                            <span className="text-[9.5px] text-slate-450 font-normal leading-normal">Trigger alarms for operations scheduled on the next 48 hours.</span>
                          </div>
                        </label>

                        <label className="flex items-start gap-2.5 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={notifPrefs.onFormsResponse}
                            onChange={(e) => savePrefs({ ...notifPrefs, onFormsResponse: e.target.checked })}
                            className="mt-0.5 accent-orange-500 rounded border-slate-300" 
                          />
                          <div>
                            <span className="font-bold block text-slate-800 leading-tight">Google Forms Survey Alerts</span>
                            <span className="text-[9.5px] text-slate-450 font-normal leading-normal">Track client feedback uploads and Keep note pins instantly.</span>
                          </div>
                        </label>

                        <label className="flex items-start gap-2.5 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={notifPrefs.onMeetUpdate}
                            onChange={(e) => savePrefs({ ...notifPrefs, onMeetUpdate: e.target.checked })}
                            className="mt-0.5 accent-orange-500 rounded border-slate-300" 
                          />
                          <div>
                            <span className="font-bold block text-slate-800 leading-tight">Google Meet Sync Actions</span>
                            <span className="text-[9.5px] text-slate-450 font-normal leading-normal">Real-time session join link creations on G-Calendar events.</span>
                          </div>
                        </label>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex justify-end">
                        <button
                          type="button"
                          onClick={() => setShowPrefPanel(false)}
                          className="bg-orange-500 hover:bg-orange-600 font-extrabold text-[10px] text-white px-3 py-1.5 rounded transition cursor-pointer shadow-xs shadow-orange-500/10"
                        >
                          Show Workspace Alerts
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center text-slate-400">
                          No recent real-time updates
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <div key={n.id} className={`p-3 hover:bg-slate-50 transition border-b border-slate-50 ${!n.read ? 'bg-orange-50/30' : ''}`}>
                            <div className="flex justify-between items-start">
                              <span className="font-bold text-[11px] text-orange-600">
                                {n.title}
                              </span>
                              <span className="text-[9px] text-slate-450 font-mono font-bold">
                                {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-slate-600 text-[11px] mt-0.5">{n.body}</p>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Main Google Profile Login / Logout */}
            <div id="auth-state-box">
              {user ? (
                <div className="flex items-center space-x-2">
                  <div className="hidden md:flex flex-col text-right">
                    <span className="text-[11px] font-bold text-slate-800 truncate max-w-[125px]">{user.displayName || user.email}</span>
                    <span className="text-[9px] text-emerald-600 font-mono font-bold flex items-center justify-end gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Workspace Connected
                    </span>
                  </div>
                  {user.photoURL ? (
                    <img 
                      src={user.photoURL} 
                      alt="avatar" 
                      className="h-8 w-8 rounded-full border border-slate-200"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-700">
                      {user.email?.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <button
                    id="logout-btn"
                    onClick={onLogout}
                    title="Sign out of Google"
                    className="p-2 bg-slate-50 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-lg border border-slate-200 transition cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  id="google-sso-trigger"
                  onClick={onLogin}
                  disabled={isLoggingIn}
                  className="flex items-center space-x-2 bg-gradient-to-r from-orange-550 to-orange-600 hover:from-orange-500 hover:to-orange-550 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg shadow-sm transition disabled:opacity-50 cursor-pointer"
                >
                  {isLoggingIn ? (
                    <>
                      <RefreshCw className="h-3 w-3 animate-spin" />
                      <span>Connecting...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5 text-amber-200" />
                      <span>Workspace SSO</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Mobile Menu Navigation bar */}
      <div className="lg:hidden flex justify-around border-t border-slate-200 bg-white/95 py-2.5 backdrop-blur">
        {tabItems.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`text-[10px] font-extrabold flex flex-col items-center space-y-0.5 transition ${
              activeTab === tab.id ? "text-orange-600" : "text-slate-500"
            }`}
          >
            <span>{tab.label.split(" ")[0]}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};
