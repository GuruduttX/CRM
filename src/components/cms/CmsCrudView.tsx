"use client";

import { useState } from "react";
import { Plus, Edit2, Trash2, Search, X, Upload } from "lucide-react";
import { useCmsData, CollectionName, BaseRecord } from "@/lib/cms-data";
import { useCmsAuth } from "@/lib/cms-auth";

export interface CrudField {
  key: string;
  label: string;
  type: "text" | "number" | "boolean" | "select" | "image" | "tagList";
  options?: string[]; // For select
  required?: boolean;
}

export interface CmsCrudViewProps {
  collection: CollectionName;
  title: string;
  description: string;
  fields: CrudField[];
  columns?: string[]; // which fields to show in table
}

export function CmsCrudView({ collection, title, description, fields, columns }: CmsCrudViewProps) {
  const { data, createItem, updateItem, deleteItem } = useCmsData();
  const { user } = useCmsAuth();
  
  const records = data[collection] || [];
  
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [isUploading, setIsUploading] = useState(false);

  const displayCols = columns || fields.map(f => f.key);
  
  const filteredRecords = records.filter(record => 
    Object.values(record).some(v => 
      String(v).toLowerCase().includes(search.toLowerCase())
    )
  );

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({});
    setModalOpen(true);
  };

  const handleOpenEdit = (record: BaseRecord) => {
    setEditingId(record.id);
    setFormData({ ...record });
    setModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this record?")) {
      deleteItem(collection, id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateItem(collection, editingId, formData);
    } else {
      createItem(collection, formData);
    }
    setModalOpen(false);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{title}</h2>
          <p className="text-slate-500 mt-1">{description}</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold shadow-md shadow-blue-600/20 transition-all hover:shadow-lg hover:-translate-y-0.5 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" /> Add Record
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
          <div className="relative w-full max-w-sm">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search records..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div className="text-sm text-slate-500 font-medium">
            {filteredRecords.length} record(s)
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                {displayCols.map(colKey => {
                  const field = fields.find(f => f.key === colKey);
                  return (
                    <th key={colKey} className="px-6 py-3 font-semibold">
                      {field?.label || colKey}
                    </th>
                  );
                })}
                <th className="px-6 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={displayCols.length + 1} className="px-6 py-12 text-center text-slate-500 italic">
                    No records found.
                  </td>
                </tr>
              ) : (
                filteredRecords.map(record => (
                  <tr key={record.id} className="hover:bg-slate-50/80 transition-colors">
                    {displayCols.map(colKey => {
                      const field = fields.find(f => f.key === colKey);
                      let val = record[colKey];
                      if (field?.type === 'boolean') {
                        val = val ? 'Yes' : 'No';
                      }
                      if (field?.type === 'image') {
                        return (
                          <td key={colKey} className="px-6 py-2">
                            {val ? (
                              <img src={val} alt={record.id} className="h-12 w-20 object-cover rounded shadow-sm border border-slate-200" onError={(e) => { e.currentTarget.src="https://via.placeholder.com/80x48?text=Error" }} />
                            ) : (
                              <div className="h-12 w-20 bg-slate-100 border border-slate-200 border-dashed rounded flex items-center justify-center">
                                <span className="text-[10px] text-slate-400">No Image</span>
                              </div>
                            )}
                          </td>
                        );
                      }
                      if (field?.type === 'tagList') {
                        const allTags = Array.isArray(val) ? val : [];
                        return (
                          <td key={colKey} className="px-6 py-3.5 text-slate-700 text-xs">
                            <div className="flex flex-wrap gap-1">
                              {allTags.slice(0, 3).map((t, i) => (
                                <span key={i} className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-600 border border-slate-200">{t}</span>
                              ))}
                              {allTags.length > 3 && <span className="text-slate-400">+{allTags.length - 3}</span>}
                              {allTags.length === 0 && <span className="text-slate-400 italic">No tags</span>}
                            </div>
                          </td>
                        );
                      }
                      return (
                        <td key={colKey} className="px-6 py-3.5 text-slate-700">
                          {val}
                        </td>
                      );
                    })}
                    <td className="px-6 py-3.5 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(record)}
                        className="inline-flex items-center justify-center h-8 w-8 rounded bg-slate-100 text-slate-600 hover:bg-blue-100 hover:text-blue-600 transition-colors"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(record.id)}
                        className="inline-flex items-center justify-center h-8 w-8 rounded bg-slate-100 text-slate-600 hover:bg-red-100 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 sm:p-6 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl ring-1 ring-slate-900/5 w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-800">
                {editingId ? "Edit Record" : "Add New Record"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-5 overflow-y-auto flex-1 custom-scrollbar">
              <form id="crud-form" onSubmit={handleSubmit} className="space-y-4">
                {fields.map(field => (
                  <div key={field.key} className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700">
                      {field.label} {field.required && <span className="text-red-500">*</span>}
                    </label>
                    
                    {field.type === 'text' && (
                      <input
                        type="text"
                        required={field.required}
                        value={formData[field.key] || ""}
                        onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                        className="w-full border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm bg-slate-50/50 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                      />
                    )}
                    
                    {field.type === 'number' && (
                      <input
                        type="number"
                        required={field.required}
                        value={formData[field.key] || ""}
                        onChange={(e) => setFormData({ ...formData, [field.key]: Number(e.target.value) })}
                        className="w-full border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm bg-slate-50/50 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                      />
                    )}
                    
                    {field.type === 'select' && field.options && (
                      <select
                        required={field.required}
                        value={formData[field.key] || ""}
                        onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                        className="w-full border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm bg-slate-50/50 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                      >
                        <option value="">Select...</option>
                        {field.options.map(opt => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    )}
                    
                    {field.type === 'boolean' && (
                      <div className="flex items-center gap-2 mt-1">
                        <input
                          type="checkbox"
                          checked={!!formData[field.key]}
                          onChange={(e) => setFormData({ ...formData, [field.key]: e.target.checked })}
                          className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm text-slate-600">Yes</span>
                      </div>
                    )}
                    
                    {field.type === 'image' && (
                      <div className="p-4 border border-slate-200 rounded-lg bg-slate-50 space-y-3">
                        <div className="flex flex-col sm:flex-row items-center gap-4">
                           <div className="flex-1 w-full">
                             <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Image URL</label>
                             <input
                               type="text"
                               placeholder="https://..."
                               required={field.required}
                               value={formData[field.key] || ""}
                               onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                               className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm bg-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                             />
                           </div>
                           <div className="flex items-center justify-center sm:pt-5">
                             <span className="text-[11px] font-bold text-slate-400 uppercase">OR</span>
                           </div>
                           <div className="flex-1 w-full sm:pt-5">
                             <label className={`w-full py-2 bg-white border ${isUploading ? 'border-blue-300 text-blue-500' : 'border-slate-300 text-slate-700 hover:bg-slate-100'} rounded-md text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer`}>
                               <Upload className="w-4 h-4" />
                               {isUploading ? "Uploading..." : "Upload Image"}
                               <input 
                                 type="file" 
                                 accept="image/*" 
                                 className="hidden" 
                                 disabled={isUploading}
                                 onChange={(e) => {
                                   const file = e.target.files?.[0];
                                   if (!file) return;
                                   
                                   setIsUploading(true);
                                   const reader = new FileReader();
                                   reader.readAsDataURL(file);
                                   reader.onload = async () => {
                                     try {
                                       const res = await fetch("/api/cms/upload", {
                                         method: "POST",
                                         headers: { "Content-Type": "application/json" },
                                         body: JSON.stringify({ file: reader.result })
                                       });
                                       const data = await res.json();
                                       if (data.success) {
                                         setFormData({ ...formData, [field.key]: data.url });
                                       } else {
                                         alert("Upload failed: " + data.error);
                                       }
                                     } catch (err) {
                                       alert("Upload failed");
                                     } finally {
                                       setIsUploading(false);
                                     }
                                   };
                                 }}
                               />
                             </label>
                           </div>
                        </div>
                        {formData[field.key] && (
                          <div className="mt-3 border border-slate-200 rounded-md overflow-hidden h-32 flex justify-center bg-slate-200/50 relative">
                            <img 
                              src={formData[field.key]} 
                              alt="Preview" 
                              className="h-full object-cover w-full" 
                              onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling?.classList.remove('hidden'); }} 
                            />
                            <div className="hidden absolute inset-0 flex items-center justify-center text-slate-400 text-xs italic">
                              Invalid Image URL
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {field.type === 'tagList' && (
                      <div className="space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-lg">
                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                          Tags <span className="text-[9px] text-slate-400 normal-case font-normal">(Add relevant tags for search)</span>
                        </label>
                        <div className="flex flex-wrap gap-2 mb-3">
                           {Array.isArray(formData[field.key]) && formData[field.key].map((t: string, i: number) => (
                              <span key={i} className="inline-flex items-center gap-1.5 bg-white border border-slate-200 px-2.5 py-1 rounded-md text-xs text-slate-700 font-medium shadow-sm">
                                {t}
                                <button type="button" onClick={() => {
                                  const newTags = [...formData[field.key]];
                                  newTags.splice(i, 1);
                                  setFormData({...formData, [field.key]: newTags});
                                }} className="text-slate-400 hover:text-red-500 transition-colors">&times;</button>
                              </span>
                           ))}
                           {(!Array.isArray(formData[field.key]) || !formData[field.key].length) && <span className="text-xs text-slate-400 italic">No tags added yet.</span>}
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <input type="text" id={`new-tag-${field.key}`} placeholder="e.g. Maldives, Luxury, Beach..." className="flex-1 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all" onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const val = e.currentTarget.value.trim();
                              if (val) {
                                const current = Array.isArray(formData[field.key]) ? formData[field.key] : [];
                                setFormData({...formData, [field.key]: [...current, val]});
                                e.currentTarget.value = "";
                              }
                            }
                          }}/>
                          <button type="button" onClick={() => {
                            const input = document.getElementById(`new-tag-${field.key}`) as HTMLInputElement;
                            const val = input.value.trim();
                            if (val) {
                              const current = Array.isArray(formData[field.key]) ? formData[field.key] : [];
                              setFormData({...formData, [field.key]: [...current, val]});
                              input.value = "";
                            }
                          }} className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shadow-sm">
                            + Add Tag
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </form>
            </div>
            
            <div className="p-5 border-t border-slate-100 bg-slate-50/80 flex justify-end gap-3 rounded-b-2xl">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 hover:text-slate-900 shadow-sm transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="crud-form"
                className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-md shadow-blue-600/20 transition-all hover:-translate-y-0.5"
              >
                Save Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
