import { useState } from "react";
import { AppShell } from "@/components/crm/AppShell";
import { useLeads } from "@/lib/lead-context";
import { MessageTemplate } from "@/lib/crm-data";
import { Plus, Search, MoreVertical, Edit2, Trash2, Send, MessageSquare, FileText, Globe, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const Content = () => {
  const { 
    messageTemplates, addMessageTemplate, updateMessageTemplate, deleteMessageTemplate,
    storedFiles, addStoredFile, deleteStoredFile
  } = useLeads();
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("messages");
  
  const [open, setOpen] = useState(false);
  const [fileModalOpen, setFileModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<MessageTemplate | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    category: "WhatsApp" as const,
    tags: "" as string,
    fileUrl: "",
    fileName: ""
  });

  const [fileFormData, setFileFormData] = useState({
    tags: "",
    fileUrl: "",
    fileName: ""
  });

  const handleOpenAdd = () => {
    setEditingTemplate(null);
    setFormData({ title: "", content: "", category: "WhatsApp", tags: "", fileUrl: "", fileName: "" });
    setOpen(true);
  };

  const handleOpenEdit = (t: MessageTemplate) => {
    setEditingTemplate(t);
    setFormData({ 
      title: t.title, 
      content: t.content, 
      category: t.category as any,
      tags: t.tags?.join(", ") || "",
      fileUrl: t.fileUrl || "",
      fileName: t.fileName || ""
    });
    setOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...formData,
      tags: formData.tags.split(",").map(t => t.trim()).filter(t => t !== "")
    };
    if (editingTemplate) {
      updateMessageTemplate(editingTemplate.id, data);
    } else {
      addMessageTemplate(data);
    }
    setOpen(false);
  };

  const handleFileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileFormData.fileUrl) {
      toast.error("Please upload a file");
      return;
    }
    addStoredFile({
      name: fileFormData.fileName,
      url: fileFormData.fileUrl,
      tags: fileFormData.tags.split(",").map(t => t.trim()).filter(t => t !== "")
    });
    setFileModalOpen(false);
    setFileFormData({ tags: "", fileUrl: "", fileName: "" });
  };

  const [folder, setFolder] = useState("all");

  const allTags = Array.from(new Set([
    ...messageTemplates.flatMap(t => t.tags || []),
    ...storedFiles.flatMap(f => f.tags || [])
  ])).sort();

  const filtered = messageTemplates.filter(t => {
    const matchesSearch = (t.title || "").toLowerCase().includes(search.toLowerCase()) || 
                          (t.content || "").toLowerCase().includes(search.toLowerCase()) ||
                          t.tags?.some(tag => (tag || "").toLowerCase().includes(search.toLowerCase()));
    
    if (folder === "all") return matchesSearch;
    if (folder === "intro") return matchesSearch && ((t.title || "").toLowerCase().includes("intro") || t.tags?.some(tag => (tag || "").toLowerCase() === "introduction"));
    if (folder === "followup") return matchesSearch && ((t.title || "").toLowerCase().includes("follow") || t.tags?.some(tag => (tag || "").toLowerCase() === "follow-up"));
    return matchesSearch && t.tags?.some(tag => (tag || "").toLowerCase() === folder.toLowerCase());
  });

  const filteredFiles = storedFiles.filter(f => {
    const matchesSearch = (f.name || "").toLowerCase().includes(search.toLowerCase()) || 
                          f.tags?.some(tag => (tag || "").toLowerCase().includes(search.toLowerCase()));
    
    if (folder === "all") return matchesSearch;
    
    // Dynamic tag matching
    return matchesSearch && f.tags?.some(tag => (tag || "").toLowerCase() === folder.toLowerCase());
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, isStandalone: boolean = false) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Url = reader.result as string;
        if (isStandalone) {
          setFileFormData({
            ...fileFormData,
            fileName: file.name,
            fileUrl: base64Url
          });
        } else {
          setFormData({
            ...formData,
            fileName: file.name,
            fileUrl: base64Url
          });
        }
        toast.info(`File "${file.name}" attached.`);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <AppShell title="Content" subtitle="Manage your message templates, itineraries and quick responses.">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Tabs value={tab} onValueChange={setTab} className="w-auto">
            <TabsList className="bg-muted/50 border border-border/50 h-10 p-1 rounded-lg">
              <TabsTrigger value="messages" className="text-[12.5px] px-4 rounded-md data-[state=active]:bg-background data-[state=active]:shadow-sm">Messages</TabsTrigger>
              <TabsTrigger value="files" className="text-[12.5px] px-4 rounded-md data-[state=active]:bg-background data-[state=active]:shadow-sm">Itinerary Files</TabsTrigger>
              <TabsTrigger value="sequences" className="text-[12.5px] px-4 opacity-50 cursor-not-allowed">Sequences</TabsTrigger>
            </TabsList>
          </Tabs>

          <Button 
            onClick={tab === "messages" ? handleOpenAdd : () => setFileModalOpen(true)} 
            className="bg-primary hover:bg-primary/90 h-10 gap-2 text-[13px] font-bold shadow-lg shadow-primary/20"
          >
            <Plus className="h-4 w-4" /> {tab === "messages" ? "New Message" : "Upload File"}
          </Button>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder={tab === "messages" ? "Search messages or tags..." : "Search files or tags..."} 
              className="pl-9 h-10 bg-card border-border/60 focus:ring-accent/20"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={folder} onValueChange={setFolder}>
            <SelectTrigger className="w-full md:w-[200px] h-10 bg-card border-border/60 font-medium">
              <SelectValue placeholder="All Folders" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Folders</SelectItem>
              {tab === "messages" && (
                <>
                  <SelectItem value="intro">Introductions</SelectItem>
                  <SelectItem value="followup">Follow-ups</SelectItem>
                </>
              )}
              {allTags.map(tag => (
                <SelectItem key={tag} value={tag}>{tag} Tags</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {tab === "messages" ? (
          <div className="card-surface overflow-hidden border-none shadow-xl shadow-slate-200/50">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-muted/30 text-[10.5px] uppercase tracking-widest text-muted-foreground font-bold border-b border-border/70">
                  <th className="px-5 py-4">Title & Tags</th>
                  <th className="px-5 py-4">Message Preview</th>
                  <th className="px-5 py-4">Files</th>
                  <th className="px-5 py-4 text-right">Last Sent</th>
                  <th className="px-5 py-4 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-muted/20 transition-colors group">
                    <td className="px-5 py-5 min-w-[200px]">
                      <div className="flex items-start gap-3">
                        <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary mt-0.5 shrink-0 shadow-sm">
                          {t.category === "WhatsApp" ? <MessageSquare className="h-4.5 w-4.5" /> : 
                           t.category === "SMS" ? <Send className="h-4.5 w-4.5" /> : 
                           t.category === "Email" ? <FileText className="h-4.5 w-4.5" /> : <Globe className="h-4.5 w-4.5" />}
                        </div>
                        <div>
                          <div className="text-[14px] font-bold text-slate-900 group-hover:text-primary transition-colors">{t.title}</div>
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {t.tags?.map(tag => (
                              <span key={tag} className="px-2 py-0.5 rounded-full bg-slate-100 text-[9.5px] text-slate-600 font-bold uppercase tracking-wider">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-5 max-w-[300px]">
                      <div className="text-[13px] text-slate-500 line-clamp-2 leading-relaxed">{t.content}</div>
                    </td>
                    <td className="px-5 py-5">
                      {t.fileUrl ? (
                        <div className="flex items-center gap-1.5 text-[12px] text-accent font-bold bg-accent/5 px-2 py-1 rounded-md border border-accent/10 w-fit">
                          <FileText className="h-3.5 w-3.5" />
                          <span className="truncate max-w-[100px]">{t.fileName}</span>
                        </div>
                      ) : (
                        <span className="text-[12px] text-muted-foreground/30">—</span>
                      )}
                    </td>
                    <td className="px-5 py-5 text-right">
                      <div className="text-[13px] num font-medium text-slate-500">{t.lastUsed || "-"}</div>
                    </td>
                    <td className="px-5 py-5 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="h-8 w-8 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 transition group-hover:shadow-sm">
                            <MoreVertical className="h-4 w-4 text-slate-400" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-44 p-1.5 border-none shadow-xl">
                          <DropdownMenuItem onClick={() => handleOpenEdit(t)} className="gap-2.5 cursor-pointer rounded-md h-10 font-medium">
                            <Edit2 className="h-4 w-4 text-accent" /> Edit Template
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => deleteMessageTemplate(t.id)} className="gap-2.5 cursor-pointer text-destructive focus:text-destructive rounded-md h-10 font-medium">
                            <Trash2 className="h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredFiles.map((f) => (
              <div key={f.id} className="card-surface p-5 hover:border-accent/30 transition-all group relative overflow-hidden">
                <div className="absolute top-0 right-0 p-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="h-8 w-8 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 transition">
                        <MoreVertical className="h-4 w-4 text-slate-400" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44 p-1.5 border-none shadow-xl">
                      <DropdownMenuItem onClick={() => deleteStoredFile(f.id)} className="gap-2.5 cursor-pointer text-destructive focus:text-destructive rounded-md h-10 font-medium">
                        <Trash2 className="h-4 w-4" /> Delete File
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-accent/10 flex items-center justify-center text-accent shrink-0 group-hover:scale-110 transition-transform">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div className="min-w-0 pr-6">
                    <h3 className="text-[15px] font-bold text-slate-900 truncate mb-1">{f.name}</h3>
                    <div className="text-[11px] text-muted-foreground uppercase tracking-widest font-bold mb-3">{f.uploadedAt}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {f.tags.map(tag => (
                        <span key={tag} className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] text-slate-600 font-bold uppercase tracking-tight">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {filteredFiles.length === 0 && (
              <div className="col-span-full py-20 card-surface border-dashed flex flex-col items-center justify-center opacity-40">
                <FileText className="h-10 w-10 mb-2" />
                <p className="text-[14px] font-medium">No files found</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Message Modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden border-none shadow-2xl">
          <form onSubmit={handleSubmit}>
            <div className="bg-slate-900 p-6">
              <DialogTitle className="text-white text-xl">{editingTemplate ? "Edit Template" : "New Message Template"}</DialogTitle>
              <p className="text-slate-400 text-sm mt-1">Define reusable message templates for quick responses.</p>
            </div>
            <div className="p-6 grid gap-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="title" className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Template Title</Label>
                  <Input 
                    id="title" 
                    placeholder="e.g. Welcome Message" 
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    className="h-11 font-medium border-slate-200"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="category" className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Category</Label>
                  <Select 
                    value={formData.category} 
                    onValueChange={(v: any) => setFormData({ ...formData, category: v })}
                  >
                    <SelectTrigger className="h-11 font-medium border-slate-200">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                      <SelectItem value="SMS">SMS</SelectItem>
                      <SelectItem value="Email">Email</SelectItem>
                      <SelectItem value="General">General</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="tags" className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Tags (comma separated)</Label>
                <Input 
                  id="tags" 
                  placeholder="e.g. Family, High Budget, Low Budget" 
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  className="h-11 font-medium border-slate-200"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="content" className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Message Content</Label>
                <textarea 
                  id="content"
                  className="flex min-h-[120px] w-full rounded-xl border border-slate-200 bg-background px-4 py-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all leading-relaxed"
                  placeholder="Type your message here. Use @clientName or @source as placeholders."
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  required
                />
                <div className="flex items-center gap-2 mt-1">
                  <div className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                  <p className="text-[11px] text-muted-foreground italic font-medium">
                    Tip: Use <b>@clientName</b> and <b>@source</b> to insert lead details.
                  </p>
                </div>
              </div>

              <div className="grid gap-2">
                <Label className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Attach Itinerary (Optional)</Label>
                <div className="flex items-center gap-3">
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="gap-2 h-11 px-6 border-dashed border-slate-300 hover:border-accent hover:bg-accent/5 transition-all text-slate-600"
                    onClick={() => document.getElementById("file-upload")?.click()}
                  >
                    <Plus className="h-4 w-4" /> {formData.fileName ? "Change File" : "Choose File"}
                  </Button>
                  {formData.fileName && (
                    <div className="flex items-center gap-2 text-[13px] font-bold text-accent bg-accent/5 px-4 py-2 rounded-xl border border-accent/10">
                      <FileText className="h-4 w-4" />
                      <span className="truncate max-w-[200px]">{formData.fileName}</span>
                      <button 
                        type="button" 
                        onClick={() => setFormData({...formData, fileName: "", fileUrl: ""})}
                        className="ml-2 text-slate-400 hover:text-destructive transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                  <input 
                    id="file-upload" 
                    type="file" 
                    className="hidden" 
                    onChange={(e) => handleFileUpload(e, false)}
                  />
                </div>
              </div>
            </div>
            <div className="p-6 bg-slate-50 border-t flex justify-end gap-3">
              <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="h-11 px-8 font-bold text-slate-500">Cancel</Button>
              <Button type="submit" className="h-11 px-10 font-bold shadow-lg shadow-primary/20">
                {editingTemplate ? "Save Changes" : "Create Template"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* File Modal */}
      <Dialog open={fileModalOpen} onOpenChange={setFileModalOpen}>
        <DialogContent className="sm:max-w-[450px] p-0 overflow-hidden border-none shadow-2xl">
          <form onSubmit={handleFileSubmit}>
            <div className="bg-slate-900 p-6">
              <DialogTitle className="text-white text-xl">Upload New Itinerary</DialogTitle>
              <p className="text-slate-400 text-sm mt-1">Upload standalone itinerary files with tags.</p>
            </div>
            <div className="p-6 grid gap-6">
              <div className="grid gap-2">
                <Label htmlFor="file-tags" className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Tags (comma separated)</Label>
                <Input 
                  id="file-tags" 
                  placeholder="e.g. Family, High Budget, Ayodhya" 
                  value={fileFormData.tags}
                  onChange={(e) => setFileFormData({ ...fileFormData, tags: e.target.value })}
                  className="h-11 font-medium border-slate-200"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Choose Itinerary File</Label>
                <div 
                  className={cn(
                    "relative border-2 border-dashed rounded-2xl flex flex-col items-center justify-center py-10 transition-all cursor-pointer",
                    fileFormData.fileName ? "border-accent bg-accent/5" : "border-slate-200 hover:border-accent/40 hover:bg-slate-50"
                  )}
                  onClick={() => document.getElementById("standalone-file")?.click()}
                >
                  {fileFormData.fileName ? (
                    <>
                      <FileText className="h-10 w-10 text-accent mb-2" />
                      <div className="text-[14px] font-bold text-slate-900">{fileFormData.fileName}</div>
                      <div className="text-[11px] text-muted-foreground mt-1 font-medium">Click to change file</div>
                    </>
                  ) : (
                    <>
                      <Plus className="h-10 w-10 text-slate-300 mb-2" />
                      <div className="text-[14px] font-bold text-slate-600">Select Itinerary PDF/Image</div>
                      <div className="text-[11px] text-muted-foreground mt-1 font-medium uppercase tracking-wider">Drag and drop also works</div>
                    </>
                  )}
                  <input 
                    id="standalone-file" 
                    type="file" 
                    className="hidden" 
                    onChange={(e) => handleFileUpload(e, true)}
                  />
                </div>
              </div>
            </div>
            <div className="p-6 bg-slate-50 border-t flex justify-end gap-3">
              <Button type="button" variant="ghost" onClick={() => setFileModalOpen(false)} className="h-11 px-8 font-bold text-slate-500">Cancel</Button>
              <Button type="submit" className="h-11 px-10 font-bold shadow-lg shadow-primary/20">
                Upload File
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
};

export default Content;
