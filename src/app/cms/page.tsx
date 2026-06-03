"use client";

import { useEffect, useState } from "react";
import { Users, Image as ImageIcon, Map, Calculator, ArrowRight, Settings, LayoutGrid, PlusCircle, Building2, UploadCloud, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useCmsAuth } from "@/lib/cms-auth";

interface DashboardStats {
  images: number;
  hotels: number;
  transport: number;
  services: number;
  offices: number;
  users: number;
}

export default function CmsDashboard() {
  const { user } = useCmsAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/cms/stats");
        const data = await res.json();
        if (data.success) {
          setStats(data.data);
        }
      } catch (err) {
        console.error("Failed to fetch dashboard stats", err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Premium Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-slate-200 pb-6 gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-600 font-semibold mb-1">
            <LayoutGrid className="h-4 w-4" />
            <span className="text-sm tracking-wide uppercase">CMS Workspace</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Enterprise Master Data</h1>
          <p className="text-slate-500 mt-1">Manage costing algorithms, resource libraries, and user roles.</p>
        </div>
        <div className="flex items-center gap-3 bg-white border border-slate-200 px-4 py-2 rounded-full shadow-sm">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-sm font-medium text-slate-700">Authenticated as <span className="font-bold text-slate-900">{user?.name}</span></span>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow group">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Hotels & Stays</div>
            <div className="p-2 bg-slate-50 rounded-lg group-hover:bg-blue-50 transition-colors">
                <Map className="h-5 w-5 text-slate-400 group-hover:text-blue-500 transition-colors" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 mb-4">
            {loading ? "-" : stats?.hotels.toLocaleString()}
          </div>
          <Link href="/cms/costing/hotels" className="text-sm text-blue-600 hover:text-blue-700 font-medium inline-flex items-center transition-colors">
            Configure Properties <ArrowRight className="h-4 w-4 ml-1" />
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow group">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Logistics</div>
            <div className="p-2 bg-slate-50 rounded-lg group-hover:bg-emerald-50 transition-colors">
                <Calculator className="h-5 w-5 text-slate-400 group-hover:text-emerald-500 transition-colors" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 mb-4">
            {loading ? "-" : ((stats?.transport || 0) + (stats?.services || 0)).toLocaleString()}
          </div>
          <div className="flex items-center gap-3">
            <Link href="/cms/costing/transport" className="text-sm text-emerald-600 hover:text-emerald-700 font-medium transition-colors">
              Transport
            </Link>
            <span className="text-slate-300">|</span>
            <Link href="/cms/costing/services" className="text-sm text-emerald-600 hover:text-emerald-700 font-medium transition-colors">
              Services
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow group">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Asset Library</div>
            <div className="p-2 bg-slate-50 rounded-lg group-hover:bg-purple-50 transition-colors">
                <ImageIcon className="h-5 w-5 text-slate-400 group-hover:text-purple-500 transition-colors" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 mb-4">
            {loading ? "-" : stats?.images.toLocaleString()}
          </div>
          <Link href="/cms/media" className="text-sm text-purple-600 hover:text-purple-700 font-medium inline-flex items-center transition-colors">
            Manage Headers <ArrowRight className="h-4 w-4 ml-1" />
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow group">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Company Offices</div>
            <div className="p-2 bg-slate-50 rounded-lg group-hover:bg-amber-50 transition-colors">
                <Building2 className="h-5 w-5 text-slate-400 group-hover:text-amber-500 transition-colors" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 mb-4">
            {loading ? "-" : stats?.offices.toLocaleString()}
          </div>
          <Link href="/cms/offices" className="text-sm text-amber-600 hover:text-amber-700 font-medium inline-flex items-center transition-colors">
            Manage Locations <ArrowRight className="h-4 w-4 ml-1" />
          </Link>
        </div>



      </div>
      
      {/* Quick Workflows Section */}
      <div className="mt-8">
        <h3 className="text-lg font-bold text-slate-900 mb-4">Quick Workflows</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            
            <Link href="/cms/costing/hotels" className="flex flex-col p-6 bg-gradient-to-b from-white to-slate-50 border border-slate-200 rounded-xl hover:border-blue-300 hover:shadow-lg transition-all group">
                <div className="h-10 w-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Building2 className="h-5 w-5" />
                </div>
                <h4 className="font-bold text-slate-900 text-base">Add New Property</h4>
                <p className="text-sm text-slate-500 mt-1 line-clamp-2">Register a new hotel or accommodation into the master costing engine.</p>
                <div className="mt-4 flex items-center text-sm font-semibold text-blue-600">
                    <PlusCircle className="h-4 w-4 mr-1.5" /> Execute Workflow
                </div>
            </Link>

            <Link href="/cms/media" className="flex flex-col p-6 bg-gradient-to-b from-white to-slate-50 border border-slate-200 rounded-xl hover:border-blue-300 hover:shadow-lg transition-all group">
                <div className="h-10 w-10 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <UploadCloud className="h-5 w-5" />
                </div>
                <h4 className="font-bold text-slate-900 text-base">Upload Header Image</h4>
                <p className="text-sm text-slate-500 mt-1 line-clamp-2">Upload a secure high-resolution cover image to Cloudinary for PDF templates.</p>
                <div className="mt-4 flex items-center text-sm font-semibold text-purple-600">
                    <PlusCircle className="h-4 w-4 mr-1.5" /> Execute Workflow
                </div>
            </Link>

            <Link href="/cms/offices" className="flex flex-col p-6 bg-gradient-to-b from-white to-slate-50 border border-slate-200 rounded-xl hover:border-amber-300 hover:shadow-lg transition-all group">
                <div className="h-10 w-10 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Map className="h-5 w-5" />
                </div>
                <h4 className="font-bold text-slate-900 text-base">Register Office Location</h4>
                <p className="text-sm text-slate-500 mt-1 line-clamp-2">Add a new physical company office to appear globally on your generated PDFs.</p>
                <div className="mt-4 flex items-center text-sm font-semibold text-amber-600">
                    <PlusCircle className="h-4 w-4 mr-1.5" /> Execute Workflow
                </div>
            </Link>

        </div>
      </div>

    </div>
  );
}
