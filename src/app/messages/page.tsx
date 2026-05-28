"use client";

import { useState } from "react";
import { AppShell } from "@/components/crm/AppShell";
import { useLeads } from "@/lib/lead-context";
import { useRole } from "@/lib/role-context";
import { Avatar } from "@/components/crm/Avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Send, User, X, Smile, Paperclip, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function MessagesPage() {
  const { messages, sendMessage } = useLeads();
  const { user } = useRole();
  const [text, setText] = useState("");
  const [recipient, setRecipient] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const colleagues = ["Admin User", "Rahul Sharma", "Aman Gupta", "Priya Mehta", "Vikram Singh"];
  const filteredColleagues = colleagues.filter(c => c.toLowerCase().includes(searchQuery.toLowerCase()));

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !recipient) return;
    sendMessage(user?.name || "Unknown", recipient, text);
    setText("");
  };

  return (
    <AppShell title="Internal Messaging" subtitle="Real-time communication for the Sales Team">
      <div className="flex gap-6 h-[calc(100vh-200px)] max-w-7xl mx-auto w-full">
        
        {/* Left Sidebar: Search & Results */}
        <div className="w-80 flex flex-col bg-white border border-border/60 rounded-3xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-border/50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
              <input 
                type="text"
                placeholder="Search colleagues..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-[13px] outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2">
            <div className="px-3 py-4 text-[10px] uppercase tracking-wider text-muted-foreground/50 font-bold">
              {searchQuery ? "Search Results" : "Recent Discussions"}
            </div>
            <div className="space-y-1">
              {filteredColleagues.map((name) => {
                const lastMsg = messages.find(m => (m.from === name && m.to === user?.name) || (m.from === user?.name && m.to === name));
                return (
                  <button
                    key={name}
                    onClick={() => setRecipient(name)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-3 rounded-2xl text-[13px] transition-all group",
                      recipient === name ? "bg-accent/5 ring-1 ring-accent/10" : "hover:bg-slate-50"
                    )}
                  >
                    <Avatar initials={name[0]} tone={recipient === name ? "accent" : "default"} className="h-10 w-10 shrink-0" />
                    <div className="flex-1 text-left min-w-0">
                      <div className="flex items-center justify-between">
                        <div className="font-semibold text-slate-800 truncate">{name}</div>
                        {lastMsg && <div className="text-[10px] text-muted-foreground/60 shrink-0 ml-2">less than a minute</div>}
                      </div>
                      <div className="text-[11px] text-muted-foreground truncate flex items-center gap-1">
                        {lastMsg ? (
                          <>
                            {lastMsg.from === user?.name && <span className="font-medium">You:</span>}
                            {lastMsg.text}
                          </>
                        ) : "Start a conversation"}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Area: Chat or Placeholder */}
        <div className="flex-1 bg-white border border-border/60 rounded-3xl overflow-hidden shadow-sm flex flex-col relative">
          {!recipient ? (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
              <div className="h-20 w-20 rounded-full bg-slate-50 flex items-center justify-center mb-6 shadow-inner">
                <MessageCircle className="h-8 w-8 text-accent/20" />
              </div>
              <h3 className="text-[18px] font-bold text-slate-900 uppercase tracking-tight mb-2">Your Workspace Messages</h3>
              <p className="text-[13px] text-muted-foreground max-w-xs leading-relaxed">
                Select a colleague from the left sidebar to start a secure 1-to-1 conversation.
              </p>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="px-6 py-4 border-b border-border/50 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-accent/5 flex items-center justify-center ring-1 ring-accent/10">
                    <MessageCircle className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <div className="text-[14px] font-bold text-slate-900 uppercase tracking-tight">Chat with {recipient}</div>
                    <div className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">Internal Collaboration Channel</div>
                  </div>
                </div>
                <button 
                  onClick={() => setRecipient(null)}
                  className="p-2 hover:bg-slate-100 rounded-full text-muted-foreground/60 hover:text-slate-900 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Message Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30">
                {messages
                  .filter(m => (m.from === user?.name && m.to === recipient) || (m.from === recipient && m.to === user?.name))
                  .length === 0 ? (
                  <div className="flex-1 h-full flex flex-col items-center justify-center opacity-20 py-20 grayscale">
                    <Send className="h-12 w-12 mb-3" />
                    <p className="text-[13px] font-medium italic">No messages yet.</p>
                  </div>
                ) : (
                  messages
                    .filter(m => (m.from === user?.name && m.to === recipient) || (m.from === recipient && m.to === user?.name))
                    .reverse()
                    .map((msg) => (
                      <div key={msg.id} className={cn("flex items-start gap-3", msg.from === user?.name ? "flex-row-reverse" : "")}>
                        <Avatar initials={msg.from[0]} tone={msg.from === user?.name ? "accent" : "default"} className="h-8 w-8 shrink-0 mt-1" />
                        <div className={cn("flex flex-col", msg.from === user?.name ? "items-end" : "items-start")}>
                          <div className="flex items-center gap-2 mb-1 px-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-900">
                              {msg.from === user?.name ? "You" : msg.from}
                            </span>
                            <span className="text-[9px] text-muted-foreground/60">{msg.time}</span>
                          </div>
                          <div className={cn(
                            "max-w-[400px] px-5 py-3 rounded-2xl text-[14px] leading-relaxed shadow-sm",
                            msg.from === user?.name ? "bg-blue-600 text-white rounded-tr-none" : "bg-white border border-slate-200 text-slate-800 rounded-tl-none"
                          )}>
                            {msg.text}
                          </div>
                        </div>
                      </div>
                    ))
                )}
              </div>

              {/* Input Area */}
              <div className="p-6 bg-white border-t border-border/50">
                <form onSubmit={handleSend} className="relative group">
                  <input 
                    value={text} 
                    onChange={e => setText(e.target.value)}
                    placeholder="Type your message... use @ to mention" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-5 pr-32 text-[14px] outline-none focus:ring-2 focus:ring-accent/10 focus:border-accent transition-all"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 px-2 border-l border-slate-200 h-8">
                    <button type="button" className="p-2 text-muted-foreground/40 hover:text-slate-600 transition-colors">
                      <Smile className="h-5 w-5" />
                    </button>
                    <button type="button" className="p-2 text-muted-foreground/40 hover:text-slate-600 transition-colors">
                      <Paperclip className="h-5 w-5" />
                    </button>
                    <button type="submit" disabled={!text.trim()} className="ml-1 p-2.5 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 disabled:opacity-40 disabled:shadow-none transition-all">
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </AppShell>
  );
}
