import React, { useState, useEffect } from "react";
import { 
  FolderLock, 
  Database, 
  Mail, 
  Calendar as CalIcon, 
  FileEdit, 
  FileVideo, 
  CheckSquare, 
  MessageSquare, 
  FormInput, 
  Users,
  Video,
  ExternalLink,
  Plus,
  RefreshCw,
  Sparkles,
  Layers,
  Info,
  Image as ImageIcon
} from "lucide-react";
import WorkspaceService, { WorkspaceFile, WorkspaceCalendarEvent, WorkspaceTask, WorkspaceContact } from "../services/workspaceService";

interface WorkspaceIntegrationsPanelProps {
  token: string | null;
  user: any;
  onLogin: () => void;
  isLoggingIn: boolean;
}

export const WorkspaceIntegrationsPanel: React.FC<WorkspaceIntegrationsPanelProps> = ({
  token,
  user,
  onLogin,
  isLoggingIn
}) => {
  const [activeSubTab, setActiveSubTab] = useState<string>("drive");
  const [service, setService] = useState<WorkspaceService | null>(null);

  // Loaded states from real Google account
  const [driveFiles, setDriveFiles] = useState<WorkspaceFile[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<WorkspaceCalendarEvent[]>([]);
  const [tasks, setTasks] = useState<WorkspaceTask[]>([]);
  const [contacts, setContacts] = useState<WorkspaceContact[]>([]);
  const [loading, setLoading] = useState(false);
  const [opSuccessMessage, setOpSuccessMessage] = useState<string | null>(null);

  // Form states for calendar/gmail/tasks insertions
  const [mailTo, setMailTo] = useState("");
  const [mailSubject, setMailSubject] = useState("Update Progres Renovasi - NULIMID Broder Projects");
  const [mailBody, setMailBody] = useState("<p>Halo Bapak/Ibu, <br/>Progres renovasi mebel kustom dan pemasangan lampu LED strip di unit Anda berjalan lancar. Silakan pantas berkala di link hub visual kami.</p>");

  const [calSummary, setCalSummary] = useState("Site Measurement & Mockup Review");
  const [calDesc, setCalDesc] = useState("Pengukuran langsung di lokasi proyek Penthouse Kemang bersama Koordinator Carpenter BSD");
  const [calAttendee, setCalAttendee] = useState("client@example.com");

  const [newTaskTitle, setNewTaskTitle] = useState("Beli fitting lampu recessed gold");
  const [newTaskNotes, setNewTaskNotes] = useState("Quantity: 32 units, pastikan warm white 3000K.");

  // Sample materials budget table data for Google Sheet synchronization
  const materialBudgetItems = [
    { name: "Slab Marmer Carrara Italy", phase: "Loose Furniture finish", budget: 45000000, spent: 45000500, vendor: "Fagetti Marble" },
    { name: "Fitting LED strip indirect COB", phase: "MEP installation", budget: 12000000, spent: 9500000, vendor: "Panasonic Indonesia" },
    { name: "Multiplek Teak Veneer BSD custom", phase: "Material sourcing", budget: 85000000, spent: 80000000, vendor: "BSD Jaya Mandiri" },
    { name: "Kran Matte Black Kohler", phase: "Me MEP finish", budget: 8000000, spent: 8000000, vendor: "Kohler BSD" }
  ];

  useEffect(() => {
    if (token) {
      const workspaceClient = new WorkspaceService(token);
      setService(workspaceClient);
      loadActiveWorkspaceData(workspaceClient);
    } else {
      setService(null);
    }
  }, [token]);

  const loadActiveWorkspaceData = async (activeService: WorkspaceService) => {
    setLoading(true);
    setOpSuccessMessage(null);
    try {
      // Fetch concurrent APIs
      const [files, events, taskList, contactList] = await Promise.allSettled([
        activeService.listDriveFiles(),
        activeService.listCalendarEvents(),
        activeService.getTasks(),
        activeService.listContacts()
      ]);

      if (files.status === "fulfilled") setDriveFiles(files.value);
      if (events.status === "fulfilled") setCalendarEvents(events.value);
      if (taskList.status === "fulfilled") setTasks(taskList.value);
      if (contactList.status === "fulfilled") setContacts(contactList.value);
    } catch (err) {
      console.error("Failed loading active workspace integrations:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBudgetSheet = async () => {
    if (!service) return;
    setLoading(true);
    try {
      const confirmation = window.confirm("Apakah Anda yakin ingin membuat Google Sheets Anggaran baru di Akun Google Anda?");
      if (!confirmation) return;

      const sheetId = await service.createBudgetSheet("Rencana Anggaran Mebel - NULIMID Broder Projects", materialBudgetItems);
      setOpSuccessMessage(`Google Sheet Anggaran berhasil dibuat! ID: ${sheetId}. Membuka tautan...`);
      window.open(`https://docs.google.com/spreadsheets/d/${sheetId}`, "_blank");
      loadActiveWorkspaceData(service);
    } catch (err: any) {
      alert(`Sheets Error: ${err.message || err}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSendGmail = async () => {
    if (!service) return;
    if (!mailTo) {
      alert("Harap masukkan email tujuan.");
      return;
    }
    setLoading(true);
    try {
      const confirmation = window.confirm(`Kirim email notifikasi ke ${mailTo}?`);
      if (!confirmation) return;

      await service.sendEmail(mailTo, mailSubject, mailBody);
      setOpSuccessMessage(`Email Gmail berhasil terkirim ke ${mailTo}! Check inbox Anda.`);
    } catch (err: any) {
      alert(`Gmail Error: ${err.message || err}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMeeting = async () => {
    if (!service) return;
    setLoading(true);
    try {
      const confirmation = window.confirm("Jadwalkan rapat evaluasi lapangan di Google Calendar Anda?");
      if (!confirmation) return;

      const eventObj = {
        summary: calSummary,
        description: calDesc,
        startTime: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
        endTime: new Date(Date.now() + 86400000 + 3600000).toISOString(), // 1 Hour later
        attendeeEmail: calAttendee
      };

      const createdEvent = await service.createMeeting(eventObj);
      setOpSuccessMessage(`Aktivitas berhasil dijadwalkan secara langsung dengan Google Meet room! Hub: ${createdEvent.meetLink || "Tersinkronisasi"}`);
      loadActiveWorkspaceData(service);
    } catch (err: any) {
      alert(`Calendar Error: ${err.message || err}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDocSpec = async () => {
    if (!service) return;
    setLoading(true);
    try {
      const docId = await service.createProjectSpecDoc(
        "Apartemen Kemang - Penthouse 3B",
        "Spesifikasi pengerjaan mebel premium (Duco & Brass details) oleh NULIMID Broder Projects.",
        [
          { name: "Layout Design Spec", progress: 100, status: "Completed" },
          { name: "Material Woodwork Fab", progress: 85, status: "Ongoing" }
        ]
      );
      setOpSuccessMessage(`Dokumen Google Docs Spesifikasi Berhasil Dibuat! ID: ${docId}`);
      window.open(`https://docs.google.com/document/d/${docId}`, "_blank");
      loadActiveWorkspaceData(service);
    } catch (err: any) {
      alert(`Docs Error: ${err.message || err}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSlides = async () => {
    if (!service) return;
    setLoading(true);
    try {
      const slideId = await service.createMoodboardSlides("NULIMID Broder Moodboard Slide", "NULIMID Broder Projects Interior Portfolio Presentations");
      setOpSuccessMessage(`Draft Google Slides Moodboard Berhasil Dibuat! ID: ${slideId}`);
      window.open(`https://docs.google.com/presentation/d/${slideId}`, "_blank");
      loadActiveWorkspaceData(service);
    } catch (err: any) {
      alert(`Slides error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGoogleTask = async () => {
    if (!service) return;
    setLoading(true);
    try {
      const taskId = await service.createGoogleTask(newTaskTitle, newTaskNotes);
      setOpSuccessMessage(`Tugas berhasil disinkronkan ke Google Tasks Google Anda! ID: ${taskId}`);
      loadActiveWorkspaceData(service);
      setNewTaskTitle("");
      setNewTaskNotes("");
    } catch (err: any) {
      alert(`Tasks error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // 11 API descriptions
  const subTabs = [
    { id: "drive", label: "Drive (Files)", icon: FolderLock },
    { id: "sheets", label: "Sheets (Anggaran)", icon: Database },
    { id: "gmail", label: "Gmail (Alerts)", icon: Mail },
    { id: "calendar", label: "Calendar (Meetings)", icon: CalIcon },
    { id: "docs", label: "Docs (Spec)", icon: FileEdit },
    { id: "slides", label: "Slides (Moodboard)", icon: ImageIcon },
    { id: "tasks", label: "Tasks (Checklists)", icon: CheckSquare },
    { id: "meet", label: "Meet (Conferencing)", icon: Video },
    { id: "contacts", label: "Contacts (Client Directory)", icon: Users },
    { id: "forms", label: "Forms (Feedback surveys)", icon: FormInput },
    { id: "chat", label: "Chat Spaces", icon: MessageSquare }
  ];

  if (!token) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-xl mx-auto text-center space-y-5 shadow-sm">
        <FolderLock className="h-16 w-16 text-orange-500 mx-auto animate-pulse-slow" />
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Hubungkan Google Workspace Terintegrasi</h2>
          <p className="text-xs text-slate-500 mt-2 font-bold leading-relaxed">
            Untuk mengaktifkan seluruh fungsionalitas operational hub yang terhubung langsung dengan Google Drive, Google Sheets, Gmail, Google Calendar, Google Docs, Slides, Google Tasks, Meet, Forms, Chat, dan Contacts Anda.
          </p>
        </div>
        
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-left text-[11px] text-slate-600 font-bold space-y-1.5 font-mono">
           <p className="text-orange-655 font-black flex items-center gap-1">
             <Info className="h-3.5 w-3.5" /> 11 Google APIs Handled
           </p>
           <p>• Google Sheets: Sinkronkan tabel anggaran proyek mebel & renovasi</p>
           <p>• Gmail: Kirim notifikasi revisi instan ke kontraktor & klien</p>
           <p>• Google Tasks: Integrasikan checklist tukang kayu langsung</p>
           <p>• Google Meet: Auto link di Kalender rapat desain interior</p>
        </div>

        <button
          onClick={onLogin}
          disabled={isLoggingIn}
          className="w-full bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-sm py-3 rounded-xl transition cursor-pointer"
        >
          {isLoggingIn ? "Menghubungkan Akun Google..." : "Otentikasi Workspace Sekarang"}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-orange-600 text-xs font-bold font-mono tracking-widest uppercase block">Workspace Active Connection</span>
          <h3 className="text-base font-extrabold text-slate-900 mt-0.5">Google API Integration dashboard</h3>
          <p className="text-[10px] text-slate-500 font-mono font-bold">Connected as: <b>{user?.email}</b></p>
        </div>
        <button
          onClick={() => service && loadActiveWorkspaceData(service)}
          className="bg-slate-100 hover:bg-slate-200 border border-slate-200 font-bold text-xs text-slate-700 px-3.5 py-1.5 rounded-lg transition flex items-center gap-1 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Reload Google Files
        </button>
      </div>

      {opSuccessMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-3.5 rounded-xl text-xs font-bold shadow-xs">
           🎉 {opSuccessMessage}
        </div>
      )}

      {/* Grid containing Sub-tabs Sidebar & Active Area */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Sub-tabs List (Column 1) */}
        <div className="bg-white border border-slate-200 p-3.5 rounded-xl shadow-sm h-fit divide-y divide-slate-100">
          <div className="pb-3 text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">
            Choose Workspace API
          </div>
          <div className="pt-3 space-y-1">
            {subTabs.map((tab) => {
              const TabIcon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveSubTab(tab.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold transition flex items-center space-x-2.5 ${
                    activeSubTab === tab.id
                      ? "bg-orange-50 text-orange-600 border border-orange-100 font-bold"
                      : "text-slate-500 hover:bg-slate-100/60 hover:text-slate-800"
                  }`}
                >
                  <TabIcon className={`h-4 w-4 ${activeSubTab === tab.id ? "text-orange-500" : "text-slate-400"}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Workspace Active Operations Board (Columns 3) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm lg:col-span-3 min-h-[350px]">
          {loading ? (
             <div className="flex flex-col items-center justify-center h-full min-h-[300px] space-y-3">
               <div className="loader" />
               <p className="text-xs text-slate-500 font-bold">Communicating with Google Cloud Platform integrations...</p>
             </div>
          ) : (
            <div className="space-y-5">
                  {/* API 1: Google Drive */}
              {activeSubTab === "drive" && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-800">Google Drive File Browser</h4>
                      <p className="text-[10px] text-slate-500 font-bold">Displays document drafts, budget files, & PDFs from your account folder</p>
                    </div>
                    <button
                      onClick={handleCreateDocSpec}
                      className="bg-orange-50 hover:bg-orange-100 border border-orange-205 text-orange-600 px-3 py-1.5 rounded text-[10px] font-bold transition cursor-pointer"
                    >
                      + Create Sample Doc Spec
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {driveFiles.length === 0 ? (
                      <div className="p-8 text-center bg-slate-50 rounded-lg text-slate-400 font-bold col-span-2 text-xs border border-slate-200">
                        Belum ada dokumen yang terdaftar di project Drive Anda. Coba klik tombol buat template spesifikasi.
                      </div>
                    ) : (
                      driveFiles.map((file) => (
                        <div key={file.id} className="bg-slate-50 p-3 rounded-lg border border-slate-200 hover:border-slate-300 transition flex justify-between items-center text-xs">
                          <div className="space-y-0.5 truncate pr-2">
                            <span className="font-bold text-slate-700 block truncate">{file.name}</span>
                            <span className="text-[9px] text-slate-400 font-mono font-bold truncate">{file.mimeType.split(".").pop()} ID: {file.id.substring(0, 10)}...</span>
                          </div>
                          {file.webViewLink && (
                            <a 
                              href={file.webViewLink} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="bg-white border border-slate-200 hover:bg-slate-100 p-2 rounded text-orange-600 transition"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* API 2: Google Sheets */}
              {activeSubTab === "sheets" && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-800">Google Sheets Budget Matrix</h4>
                      <p className="text-[10px] text-slate-500 font-bold">Synchronize material item lists directly with interactive spreadsheets</p>
                    </div>
                    <button
                      onClick={handleCreateBudgetSheet}
                      className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-250 text-emerald-705 px-3 py-1.5 rounded text-[10px] font-bold transition cursor-pointer"
                    >
                      Export to Sheet
                    </button>
                  </div>

                  <div className="overflow-x-auto bg-slate-50 rounded-xl border border-slate-200">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-100 text-slate-600 font-bold uppercase text-[9px]">
                        <tr>
                          <th className="p-3">Material Name</th>
                          <th className="p-3">Phase Stage</th>
                          <th className="p-3 text-right">Budget Assigned</th>
                          <th className="p-3 text-right">Spent Amount</th>
                          <th className="p-3">Supplier/Vendor</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 font-bold bg-white text-slate-750">
                        {materialBudgetItems.map((item, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/55">
                            <td className="p-3 text-slate-800 font-extrabold">{item.name}</td>
                            <td className="p-3 text-slate-500">{item.phase}</td>
                            <td className="p-3 text-right text-sky-700">Rp {item.budget.toLocaleString()}</td>
                            <td className="p-3 text-right text-emerald-700">Rp {item.spent.toLocaleString()}</td>
                            <td className="p-3 text-slate-450 text-[10px] font-mono">{item.vendor}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* API 3: Gmail */}
              {activeSubTab === "gmail" && (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                    <h4 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                       <Mail className="h-4 w-4 text-orange-500" /> Dispatch Gmail Alert to Project stakeholders
                    </h4>
                    
                    <div className="grid grid-cols-1 gap-3.5 text-xs text-slate-600 font-bold">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">To (Recipient Email Address):</label>
                        <input
                          type="email"
                          placeholder="client@example.com"
                          value={mailTo}
                          onChange={(e) => setMailTo(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded px-3 py-2 text-slate-800 focus:outline-none focus:border-orange-500 font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Subject:</label>
                        <input
                          type="text"
                          value={mailSubject}
                          onChange={(e) => setMailSubject(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded px-3 py-2 text-slate-800 focus:outline-none focus:border-orange-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Email Body Content (HTML allowed):</label>
                        <textarea
                          rows={3}
                          value={mailBody}
                          onChange={(e) => setMailBody(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded p-3 text-slate-800 focus:outline-none font-mono focus:border-orange-500"
                        />
                      </div>
                    </div>

                    <button
                      onClick={handleSendGmail}
                      className="w-full bg-orange-500 hover:bg-orange-600 font-extrabold text-xs text-white py-2 rounded transition cursor-pointer"
                    >
                      Kirim Email via Real Gmail API
                    </button>
                  </div>
                </div>
              )}
                   {/* API 4: Google Calendar */}
              {activeSubTab === "calendar" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Creating Calendar item */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                    <h5 className="text-xs font-black text-slate-800 uppercase tracking-wide">Schedule On-site Mockup Meeting</h5>
                    
                    <div className="text-xs space-y-2.5 text-slate-605 font-bold">
                      <div>
                        <label className="text-[10px] text-slate-400 font-extrabold uppercase block mb-1">Event Summary:</label>
                        <input
                          type="text"
                          value={calSummary}
                          onChange={(e) => setCalSummary(e.target.value)}
                          className="w-full bg-white border border-slate-200 p-2 rounded text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 font-extrabold uppercase block mb-1">Attendee Invite:</label>
                        <input
                          type="email"
                          value={calAttendee}
                          onChange={(e) => setCalAttendee(e.target.value)}
                          className="w-full bg-white border border-slate-200 p-2 rounded text-slate-850 font-mono"
                        />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-extrabold uppercase block mb-1">Event Description:</p>
                        <textarea
                          rows={2}
                          value={calDesc}
                          onChange={(e) => setCalDesc(e.target.value)}
                          className="w-full bg-white border border-slate-200 p-2 rounded text-slate-850 font-mono"
                        />
                      </div>
                      <div className="bg-orange-50 p-2.5 rounded border border-orange-100 text-[10px] text-orange-600 font-bold">
                        ⭐ <b>Includes Google Meet space generation:</b> Other team members can instantly connect to evaluate cabinetry design online.
                      </div>
                    </div>

                    <button
                      onClick={handleCreateMeeting}
                      className="w-full bg-orange-500 hover:bg-orange-600 font-extrabold text-xs text-white py-2 rounded transition cursor-pointer"
                    >
                      Schedule Event via Google Calendar
                    </button>
                  </div>

                  {/* List from Calendar */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                    <h5 className="text-xs font-black text-slate-800 flex items-center gap-1">
                      <CalIcon className="h-4 w-4 text-emerald-600 font-extrabold" /> Upcoming Scheduled Events
                    </h5>
                    
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {calendarEvents.length === 0 ? (
                        <p className="text-[11px] text-slate-400 font-bold py-6 text-center">No upcoming events listed in Google Calendar.</p>
                      ) : (
                        calendarEvents.map((evt) => (
                          <div key={evt.id} className="bg-white p-3 rounded border border-slate-200 text-xs text-slate-705 shadow-xs">
                            <span className="font-extrabold text-slate-800 block">{evt.summary}</span>
                            <span className="text-[10px] text-slate-500 block mt-1 font-bold">Start: {new Date(evt.start).toLocaleString()}</span>
                            {evt.meetLink && (
                              <a
                                href={evt.meetLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 mt-2 text-[10px] bg-slate-100 text-orange-600 border border-slate-200 hover:bg-slate-205 px-2 py-1 rounded font-bold"
                              >
                                <Video className="h-3 w-3" /> Join Google Meet
                              </a>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* API 5: Google Docs */}
              {activeSubTab === "docs" && (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 text-center space-y-3">
                    <FileEdit className="h-12 w-12 text-orange-505 mx-auto" />
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-800">Google Docs Project Template Compiler</h4>
                      <p className="text-[11px] text-slate-500 max-w-md mx-auto mt-1 font-bold">
                        Kompilasi spesifikasi material kayu, ukuran custom wardrobe, finishing Duco, serta jadwal tukang kayu langsung ke file Google Docs baru di Akun Anda.
                      </p>
                    </div>
                    <button
                      onClick={handleCreateDocSpec}
                      className="bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs px-5 py-2.5 rounded shadow transition cursor-pointer"
                    >
                      Compile File Google Docs Spesifikasi
                    </button>
                  </div>
                </div>
              )}

              {/* API 6: Google Slides */}
              {activeSubTab === "slides" && (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 text-center space-y-3">
                    <ImageIcon className="h-12 w-12 text-orange-505 mx-auto" />
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-800 font-extrabold">Google Slides Presentations Generator</h4>
                      <p className="text-[11px] text-slate-500 max-w-md mx-auto mt-1 font-bold">
                        Membuat slide presentasi portfolio desain dan mood board interior modern minimalis versi NULIMID Broder Projects di Google Drive Anda.
                      </p>
                    </div>
                    <button
                      onClick={handleCreateSlides}
                      className="bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs px-5 py-2.5 rounded shadow transition cursor-pointer"
                    >
                      Generate Mood Board Presentation Slides
                    </button>
                  </div>
                </div>
              )}
                   {/* API 7: Google Tasks */}
              {activeSubTab === "tasks" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 font-bold text-slate-700">
                    <h5 className="text-xs font-black text-slate-800">Add Task to Google tasks</h5>
                    
                    <div className="text-xs space-y-2">
                      <div>
                        <label className="text-[10px] text-slate-450 font-bold uppercase block mb-1">Task Title:</label>
                        <input
                          type="text"
                          value={newTaskTitle}
                          onChange={(e) => setNewTaskTitle(e.target.value)}
                          className="w-full bg-white border border-slate-200 p-2 rounded text-slate-800 font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-455 font-bold uppercase block mb-1">Notes / Specifications:</label>
                        <textarea
                          rows={2}
                          value={newTaskNotes}
                          onChange={(e) => setNewTaskNotes(e.target.value)}
                          className="w-full bg-white border border-slate-200 p-2 rounded text-slate-800 font-mono font-bold"
                        />
                      </div>
                    </div>

                    <button
                      onClick={handleCreateGoogleTask}
                      className="w-full bg-orange-500 hover:bg-orange-600 font-extrabold text-xs text-white py-2 rounded transition cursor-pointer"
                    >
                      Sync to Google Tasks API
                    </button>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                    <h5 className="text-xs font-black text-slate-800 flex items-center gap-1">
                      <CheckSquare className="h-4 w-4 text-orange-500" /> Active Google Tasks lists
                    </h5>
                    
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {tasks.length === 0 ? (
                        <p className="text-[11px] text-slate-400 font-bold text-center py-6">Google Tasks list empty.</p>
                      ) : (
                        tasks.map((t) => (
                           <div key={t.id} className="bg-white p-2.5 rounded border border-slate-200 text-xs flex justify-between items-center text-slate-705 shadow-xs">
                             <div>
                                <span className="font-extrabold text-slate-850 block">{t.title}</span>
                                <span className="block text-[9px] text-slate-450 mt-0.5">{t.notes}</span>
                             </div>
                             <span className="text-[9px] bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded text-slate-605 uppercase font-mono font-bold">{t.status}</span>
                           </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* API 8 & 9: Google Meet & video Meet Rooms options */}
              {activeSubTab === "meet" && (
                <div className="space-y-4">
                  <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl relative overflow-hidden text-center space-y-4 shadow-sm">
                    <Video className="h-16 w-16 text-orange-500 mx-auto animate-pulse" />
                    <div>
                      <h4 className="font-black text-base text-slate-800">Google Meet - Instant Video Conference setup</h4>
                      <p className="text-xs text-slate-500 font-bold max-w-md mx-auto mt-1 leading-relaxed">
                        Bangun ruang rapat video instan yang dapat digunakan oleh Klien, Arsitek, Desainer Interior, serta Pengrajin Workshop di lapangan secara sekejap untuk memperjelas cetak biru konstruksi.
                      </p>
                    </div>
                    <button
                      onClick={() => handleCreateMeeting()}
                      className="bg-orange-500 hover:bg-orange-600 text-white font-black text-xs px-6 py-3 rounded-lg shadow-sm transition cursor-pointer"
                    >
                      Create Instant Meet Link with Calendar invite
                    </button>
                  </div>
                </div>
              )}
                   {/* API 10: Google Contacts (People API) */}
              {activeSubTab === "contacts" && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-800">Google Contacts & NULIMID Broder Staff Directory</h4>
                      <p className="text-[10px] text-slate-500 font-bold">Select contractor specialists or clients to communicate and coordinate</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {contacts.map((cont, i) => (
                      <div key={i} className="bg-white p-3 rounded-lg border border-slate-200 hover:border-slate-350 transition flex items-center space-x-3 text-xs shadow-xs">
                        {cont.photoUrl ? (
                          <img src={cont.photoUrl} alt="contact avatar" className="h-10 w-10 rounded-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-500 uppercase">
                            {cont.name.charAt(0)}
                          </div>
                        )}
                        <div className="space-y-0.5 truncate text-slate-705 font-bold">
                           <span className="font-extrabold text-slate-800 block truncate">{cont.name}</span>
                           <span className="text-[10px] text-slate-500 font-mono block truncate">{cont.email || "No email listed"}</span>
                           {cont.phone && <span className="text-[9px] text-slate-400 font-mono block">{cont.phone}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* API 11: Google Forms Integration */}
              {activeSubTab === "forms" && (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 text-center space-y-3">
                    <FormInput className="h-12 w-12 text-orange-500 mx-auto" />
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-800">Google Forms Client Feedback Center</h4>
                      <p className="text-[11px] text-slate-500 font-bold max-w-md mx-auto mt-1 leading-relaxed">
                        Kami mengintegrasikan Formulir Google Kepuasan Pelanggan secara default. Klien dapat mengisi formulir kualitas renovasi setelah serah terima selesai dilakukan.
                      </p>
                    </div>
                    <div className="flex justify-center gap-3">
                      <a 
                        href="https://docs.google.com/forms" 
                        target="_blank"  
                        rel="noopener noreferrer"
                        className="bg-orange-50 border border-orange-200 text-orange-600 font-bold text-xs px-4 py-2 rounded-lg flex items-center gap-1 cursor-pointer hover:bg-orange-100 transition shadow-xs"
                      >
                         Open Survey Builder <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* API 12: Google Chat Space Simulation */}
              {activeSubTab === "chat" && (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 text-center space-y-3">
                    <MessageSquare className="h-12 w-12 text-orange-505 mx-auto" />
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-800 font-extrabold">Google Chat API Webhooks & Spaces</h4>
                      <p className="text-[11px] text-slate-505 font-bold max-w-md mx-auto mt-1">
                        NULIMID Broder Projects can publish task completion signals to Google Chat spaces. Simulated message hooks are fully routed via our local operational channels.
                      </p>
                    </div>
                    <p className="text-[10px] text-slate-400 font-mono font-bold">
                      Webhook Trigger: postMessage scope: chat.messages.create enabled
                    </p>
                  </div>
                </div>
              )}

            </div>
          )}
        </div>

      </div>
    </div>
  );
};
