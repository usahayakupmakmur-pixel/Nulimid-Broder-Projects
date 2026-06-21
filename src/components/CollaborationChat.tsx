import React, { useState, useRef, useEffect } from "react";
import { 
  Send, 
  Users, 
  Building, 
  Tv, 
  Sparkles,
  MessageSquare
} from "lucide-react";
import { CollaborationMessage, UserRole } from "../types";

interface CollaborationChatProps {
  chatMessages: CollaborationMessage[];
  currentRole: UserRole;
  user: any;
  onSendWSMessage: (text: string) => void;
  connectionStatus: string;
}

export const CollaborationChat: React.FC<CollaborationChatProps> = ({
  chatMessages,
  currentRole,
  user,
  onSendWSMessage,
  connectionStatus
}) => {
  const [typedText, setTypedText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedText.trim()) return;

    onSendWSMessage(typedText.trim());
    setTypedText("");
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col h-[500px]">
      
      {/* Chat header panel */}
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <MessageSquare className="h-4 w-4 text-orange-500" />
          <div>
            <span className="font-extrabold text-xs text-slate-800 uppercase block leading-tight">NULIMID Broder Co-Working Space</span>
            <span className="text-[9px] text-slate-500 font-bold">WS Live sync chat room</span>
          </div>
        </div>

        <div className="flex items-center space-x-1.5 font-mono text-[10px]">
          <span className={`h-2.5 w-2.5 rounded-full ${
            connectionStatus === "connected" ? "bg-emerald-500 animate-pulse" : "bg-rose-500"
          }`} />
          <span className="text-slate-500 font-bold">Team Socket: Online</span>
        </div>
      </div>

      {/* Messages Feed Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/50">
        {chatMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center text-slate-400">
             <Users className="h-8 w-8 text-slate-300 mb-2 animate-pulse" />
             <p className="text-xs font-semibold">Ready to synchronized chats.</p>
             <p className="text-[10px] text-slate-400 font-mono mt-1 font-bold">First signal begins connection.</p>
          </div>
        ) : (
          chatMessages.map((msg) => {
            const isSelf = msg.senderEmail === user?.email;
            return (
              <div key={msg.id} className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}>
                <div className="flex items-center space-x-1 mb-0.5">
                  <span className="text-[10px] font-bold text-slate-700">
                     {msg.senderName}
                  </span>
                  <span className={`text-[8px] font-mono px-1.5 py-0.2 rounded font-black border ${
                    msg.senderRole === 'Admin' ? 'bg-indigo-50 border-indigo-100 text-indigo-700' :
                    msg.senderRole === 'Project Manager' ? 'bg-sky-50 border-sky-105 text-sky-700' :
                    msg.senderRole === 'Designer' ? 'bg-teal-50 border-teal-100 text-teal-700' : 'bg-slate-100 border-slate-200 text-slate-500'
                  }`}>
                    {msg.senderRole}
                  </span>
                </div>

                <div className={`p-3 rounded-2xl max-w-[80%] text-xs font-mono leading-relaxed shadow-xs ${
                  isSelf 
                    ? 'bg-orange-500 text-white rounded-tr-none font-bold' 
                    : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none font-semibold'
                }`}>
                  {msg.text}
                </div>

                <span className="text-[8px] text-slate-400 font-mono font-bold mt-0.5">
                   {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Inputs bar */}
      <form onSubmit={handleSend} className="p-3 bg-slate-50/55 border-t border-slate-200 flex gap-2">
        <input
          type="text"
          placeholder={`Type message as ${currentRole}...`}
          value={typedText}
          onChange={(e) => setTypedText(e.target.value)}
          className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2 text-xs text-slate-800 font-bold focus:outline-none focus:border-orange-500"
        />
        <button
          type="submit"
          className="bg-orange-500 hover:bg-orange-600 p-2.5 rounded-xl text-white transition flex items-center justify-center cursor-pointer shadow-sm shadow-orange-500/10"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};
