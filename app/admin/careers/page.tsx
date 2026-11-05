"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye,
  Search,
  Mail,
  Phone,
  PackageSearch,
  ChevronLeft,
  ChevronRight,
  Download,
  Briefcase,
  X,
  FileText,
  ExternalLink,
  Trash2,
  Check,
  CheckCircle,
  Ban,
  FileSpreadsheet,
  Copy,
  Clock,
  ArrowRight,
  Star
} from "lucide-react";
import { db } from "@/app/lib/firebase";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import Link from "next/link";

interface CareerApplication {
  id: string;
  appId: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  position: string;
  experience: string;
  qualification: string;
  currentCompanyCollege?: string;
  noticePeriod?: string;
  expectedSalary?: string;
  skills: string;
  coverLetter: string;
  linkedin?: string;
  portfolio?: string;
  resumeURL: string;
  resumeFileName: string;
  status: "New" | "Screening" | "Technical" | "HR" | "Offer" | "Hired" | "Rejected" | "Uploading Resume..." | "Resume Upload Failed" | "Shortlisted" | "Interview";
  createdAt: number;
  updatedAt?: number;
  starred?: boolean;
  notes?: Array<{ id: string; author: string; text: string; createdAt: number }>;
  emailLogs?: Array<{ id: string; type: string; subject: string; body: string; sentAt: number; sender: string }>;
}

const statusColors = {
  New: "text-blue-600 bg-blue-50 border-blue-100",
  Shortlisted: "text-purple-600 bg-purple-50 border-purple-100",
  Screening: "text-cyan-600 bg-cyan-50 border-cyan-100",
  Interview: "text-amber-600 bg-amber-50 border-amber-100",
  Technical: "text-indigo-600 bg-indigo-50 border-indigo-100",
  HR: "text-purple-600 bg-purple-50 border-purple-100",
  Offer: "text-amber-600 bg-amber-50 border-amber-100",
  Hired: "text-emerald-600 bg-emerald-50 border-emerald-100",
  Rejected: "text-red-600 bg-red-50 border-red-100",
  "Uploading Resume...": "text-sky-600 bg-sky-50 border-sky-100 animate-pulse",
  "Resume Upload Failed": "text-rose-600 bg-rose-50 border-rose-100",
};

export default function AdminCareersPage() {
  const [applications, setApplications] = useState<CareerApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [timeFilter, setTimeFilter] = useState<string>("all"); // "all", "today", "week", "month"
  const [selectedApp, setSelectedApp] = useState<CareerApplication | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [now] = useState(() => Date.now());
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const itemsPerPage = 8;

  // ATS States
  const [mockRole, setMockRole] = useState<"Admin" | "HR Manager" | "Recruiter">(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("vtx_mock_role") as "Admin" | "HR Manager" | "Recruiter" | null) || "Admin";
    }
    return "Admin";
  });
  const [starredFilter, setStarredFilter] = useState(false);
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "experience" | "salary">("newest");

  // Sync role to localStorage
  const handleRoleChange = (role: "Admin" | "HR Manager" | "Recruiter") => {
    setMockRole(role);
    if (typeof window !== "undefined") {
      localStorage.setItem("vtx_mock_role", role);
    }
  };

  const toggleStar = async (id: string, currentStarred: boolean) => {
    try {
      await fetch("/api/admin/careers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action: "toggle_star", starred: !currentStarred }),
      });
      // State automatically updates via Firestore onSnapshot
    } catch (error) {
      console.error("Failed to toggle star:", error);
    }
  };

  // Real-time synchronization using onSnapshot
  useEffect(() => {
    const q = query(collection(db, "careerApplications"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const apps = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as CareerApplication[];
      setApplications(apps);
      setLoading(false);
    }, (error) => {
      console.warn("Firestore real-time read restricted by rules, using fallbacks:", error.message);
      // Fallback API polling
      fetch("/api/admin/careers")
        .then(res => res.json())
        .then(data => {
          setApplications(data);
          setLoading(false);
        })
        .catch(err => {
          console.error("Dashboard database polling failed:", err);
          setLoading(false);
        });
    });

    return () => unsubscribe();
  }, []);

  const updateStatus = async (id: string, newStatus: CareerApplication["status"]) => {
    if (mockRole === "Recruiter" && (newStatus === "Hired" || newStatus === "Rejected")) {
      alert("Permission Denied: Recruiters cannot change status to Hired or Rejected.");
      return;
    }

    try {
      const res = await fetch("/api/admin/careers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (res.ok) {
        setApplications(prev =>
          prev.map(app => (app.id === id ? { ...app, status: newStatus, updatedAt: Date.now() } : app))
        );
        if (selectedApp && selectedApp.id === id) {
          setSelectedApp(prev => prev ? { ...prev, status: newStatus, updatedAt: Date.now() } : null);
        }
      }
    } catch (error) {
      console.error("Failed to update status:", error);
    }
  };

  const deleteApplication = async (id: string) => {
    if (mockRole !== "Admin") {
      alert("Permission Denied: Only Admins can permanently delete application records.");
      return;
    }

    if (!window.confirm("Are you sure you want to permanently delete this application? This action is irreversible.")) return;
    try {
      const res = await fetch(`/api/admin/careers?id=${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        setApplications(prev => prev.filter(app => app.id !== id));
        if (selectedApp?.id === id) {
          setSelectedApp(null);
        }
      }
    } catch (error) {
      console.error("Failed to delete application:", error);
    }
  };

  // Copy to clipboard helper
  const handleCopyPhone = (phone: string, id: string) => {
    navigator.clipboard.writeText(phone);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Export to CSV
  const handleExportCSV = () => {
    if (filteredApplications.length === 0) return;
    
    const headers = [
      "Application ID", "Full Name", "Email", "Phone", "Location", 
      "Position", "Experience", "Qualification", "Company/College", 
      "Notice Period", "Expected Salary", "Skills", "Status", "Applied Date"
    ];

    const rows = filteredApplications.map(app => [
      app.appId,
      app.fullName,
      app.email,
      app.phone,
      `"${app.city}, ${app.state}"`,
      app.position,
      app.experience,
      app.qualification,
      `"${app.currentCompanyCollege || 'N/A'}"`,
      app.noticePeriod || "N/A",
      app.expectedSalary || "N/A",
      `"${app.skills}"`,
      app.status,
      new Date(app.createdAt).toLocaleDateString()
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `VexaTech_Recruitment_Report_${filteredApplications.length}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter & Search Logic
  // eslint-disable-next-line react-hooks/preserve-manual-memoization
  const filteredApplications = useMemo(() => {
    const oneDay = 24 * 60 * 60 * 1000;

    const filtered = applications.filter(app => {
      // 1. Search Query (Name, Email, Skills, Position)
      const searchQuery = search.toLowerCase();
      const matchSearch =
        app.fullName.toLowerCase().includes(searchQuery) ||
        app.email.toLowerCase().includes(searchQuery) ||
        app.skills.toLowerCase().includes(searchQuery) ||
        app.position.toLowerCase().includes(searchQuery);

      // 2. Status Filter
      const matchStatus = statusFilter === "all" || app.status === statusFilter;

      // 3. Time Filter
      let matchTime = true;
      if (timeFilter === "today") {
        matchTime = now - app.createdAt < oneDay;
      } else if (timeFilter === "week") {
        matchTime = now - app.createdAt < oneDay * 7;
      } else if (timeFilter === "month") {
        matchTime = now - app.createdAt < oneDay * 30;
      }

      // 4. Starred / Bookmark Filter
      const matchStarred = !starredFilter || !!app.starred;

      return matchSearch && matchStatus && matchTime && matchStarred;
    });

    // 5. Sorting
    return filtered.sort((a, b) => {
      if (sortBy === "newest") return b.createdAt - a.createdAt;
      if (sortBy === "oldest") return a.createdAt - b.createdAt;
      if (sortBy === "experience") {
        const getExpVal = (exp: string) => {
          const match = exp.match(/(\d+)/);
          return match ? parseInt(match[0], 10) : 0;
        };
        return getExpVal(b.experience) - getExpVal(a.experience);
      }
      if (sortBy === "salary") {
        const getSalVal = (sal: string) => {
          const match = sal.match(/(\d+)/);
          return match ? parseInt(match[0], 10) : 0;
        };
        return getSalVal(a.expectedSalary || "") - getSalVal(b.expectedSalary || "");
      }
      return 0;
    });
  }, [applications, search, statusFilter, timeFilter, now, starredFilter, sortBy]);

  // Statistics
  const stats = useMemo(() => {
    const counts = {
      total: applications.length,
      New: 0,
      Screening: 0,
      Technical: 0,
      HR: 0,
      Offer: 0,
      Hired: 0,
      Rejected: 0,
      Shortlisted: 0, // compatibility
      Interview: 0, // compatibility
      "Uploading Resume...": 0,
      "Resume Upload Failed": 0,
    };
    applications.forEach(app => {
      const status = app.status;
      if (status in counts) {
        counts[status as keyof typeof counts]++;
      }
    });
    return {
      ...counts,
      activePipeline: counts.Screening + counts.Technical + counts.HR + counts.Offer + counts.Shortlisted + counts.Interview,
      conversionRate: counts.total > 0 ? Math.round((counts.Hired / counts.total) * 100) : 0,
    };
  }, [applications]);

  const totalPages = Math.ceil(filteredApplications.length / itemsPerPage);
  const currentItems = filteredApplications.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const formatDate = (millis: number) => {
    return new Date(millis).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="space-y-8">
      {/* ATS Header & Mock Role Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-gray-100">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Applicant Tracking System (ATS)</h1>
          <p className="text-gray-500 mt-1 font-medium">Review candidates, manage pipeline stages, view resumes, and coordinate hiring.</p>
        </div>
        <div className="flex items-center gap-3 self-start md:self-auto bg-white border border-gray-100 px-4 py-2.5 rounded-2xl shadow-xs">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Mock Access Role:</span>
          <select
            value={mockRole}
            onChange={(e) => handleRoleChange(e.target.value as "Admin" | "HR Manager" | "Recruiter")}
            className="bg-transparent border-none text-xs font-black outline-none cursor-pointer text-blue-600 hover:text-blue-700"
          >
            <option value="Admin">Admin (Full Control)</option>
            <option value="HR Manager">HR Manager (No Delete)</option>
            <option value="Recruiter">Recruiter (Read & Notes Only)</option>
          </select>
        </div>
      </div>

      {/* Analytics Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Stat Cards Grid */}
        <div className="lg:col-span-1 grid grid-cols-2 gap-4">
          {[
            { label: "Total Applications", val: stats.total, sub: "All time received", color: "border-gray-100 text-gray-900 bg-white" },
            { label: "Active Pipeline", val: stats.activePipeline, sub: "In screening/interview", color: "border-blue-100 text-blue-700 bg-blue-50/20" },
            { label: "Hired Candidates", val: stats.Hired, sub: "Contract signed", color: "border-emerald-100 text-emerald-700 bg-emerald-50/20" },
            { label: "Conversion Rate", val: `${stats.conversionRate}%`, sub: "Hired ratio", color: "border-purple-100 text-purple-700 bg-purple-50/20" },
          ].map((st, i) => (
            <div key={i} className={`p-6 rounded-3xl border flex flex-col justify-between shadow-xs ${st.color}`}>
              <span className="text-[10px] font-black uppercase tracking-widest opacity-60">{st.label}</span>
              <div className="mt-4">
                <span className="text-3xl font-black tracking-tight">{st.val}</span>
                <span className="text-[10px] block text-gray-400 font-semibold mt-1">{st.sub}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Position Distribution CSS Bar Chart */}
        <div className="bg-white border border-gray-100 p-6 rounded-3xl shadow-xs flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-1">Applications by Position</h4>
            <p className="text-[10px] text-gray-400 font-semibold mb-4">Pipeline distribution across roles</p>
          </div>
          <div className="space-y-3">
            {Object.entries(
              applications.reduce((acc, app) => {
                acc[app.position] = (acc[app.position] || 0) + 1;
                return acc;
              }, {} as Record<string, number>)
            ).slice(0, 4).map(([pos, count]) => {
              const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
              return (
                <div key={pos} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-gray-700">
                    <span className="truncate max-w-40">{pos}</span>
                    <span>{count} ({pct}%)</span>
                  </div>
                  <div className="w-full h-2 bg-gray-50 border border-gray-100/50 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
            {Object.keys(applications.reduce((acc, app) => {
              acc[app.position] = (acc[app.position] || 0) + 1;
              return acc;
            }, {} as Record<string, number>)).length === 0 && (
              <p className="text-xs text-gray-400 italic text-center py-6">No applications recorded yet</p>
            )}
          </div>
        </div>

        {/* Stage Progress CSS Chart */}
        <div className="bg-white border border-gray-100 p-6 rounded-3xl shadow-xs flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-1">Pipeline Stages breakdown</h4>
            <p className="text-[10px] text-gray-400 font-semibold mb-4">Recruitment funnel status ratio</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { name: "New", count: stats.New, color: "bg-blue-500" },
              { name: "Screening", count: stats.Screening + stats.Shortlisted, color: "bg-cyan-500" },
              { name: "Technical/HR", count: stats.Technical + stats.HR + stats.Interview, color: "bg-indigo-500" },
              { name: "Offers Out", count: stats.Offer, color: "bg-amber-500" },
            ].map(stage => {
              const pct = stats.total > 0 ? Math.round((stage.count / stats.total) * 100) : 0;
              return (
                <div key={stage.name} className="p-3 bg-gray-50/50 border border-gray-100/50 rounded-2xl flex flex-col justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${stage.color}`} />
                    <span className="text-[10px] font-bold text-gray-500 truncate">{stage.name}</span>
                  </div>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-lg font-black text-gray-900">{stage.count}</span>
                    <span className="text-[10px] text-gray-400 font-semibold">({pct}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-4 bg-white p-4 rounded-[28px] border border-gray-100 shadow-sm">
        {/* Search */}
        <div className="flex-1 w-full bg-gray-50 border border-transparent rounded-2xl px-5 py-3.5 flex items-center gap-3 focus-within:bg-white focus-within:border-blue-600/30 transition-all group shadow-inner">
          <Search size={18} className="text-gray-300 group-focus-within:text-blue-600 transition-colors" />
          <input
            placeholder="Search by name, email, skills, or position..."
            className="bg-transparent border-none outline-none text-sm w-full text-gray-900 placeholder-gray-300 font-semibold italic tracking-tight"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Filters and Actions */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {/* Star Filter Button */}
          <button
            onClick={() => setStarredFilter(!starredFilter)}
            className={`flex items-center gap-1.5 px-5 py-3.5 rounded-2xl text-xs font-bold transition-all border active:scale-95 shadow-sm cursor-pointer ${
              starredFilter
                ? "bg-amber-500 text-white border-amber-500 hover:bg-amber-600"
                : "bg-white text-gray-500 border-gray-100 hover:bg-gray-50"
            }`}
            title="Filter starred candidates"
          >
            <Star size={16} className={starredFilter ? "fill-white" : ""} />
            Starred Only
          </button>

          {/* Status */}
          <select
            className="bg-white border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-bold outline-none cursor-pointer hover:bg-gray-50 transition-all text-gray-500 hover:text-gray-900 shadow-sm"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Stages</option>
            <option value="New">New</option>
            <option value="Screening">Screening</option>
            <option value="Technical">Technical</option>
            <option value="HR">HR</option>
            <option value="Offer">Offer</option>
            <option value="Hired">Hired</option>
            <option value="Rejected">Rejected</option>
          </select>

          {/* Sort By */}
          <select
            className="bg-white border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-bold outline-none cursor-pointer hover:bg-gray-50 transition-all text-gray-500 hover:text-gray-900 shadow-sm"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "newest" | "oldest" | "experience" | "salary")}
          >
            <option value="newest">Applied: Newest</option>
            <option value="oldest">Applied: Oldest</option>
            <option value="experience">Experience: High → Low</option>
            <option value="salary">Expected Salary: Low → High</option>
          </select>

          {/* Time Filter */}
          <select
            className="bg-white border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-bold outline-none cursor-pointer hover:bg-gray-50 transition-all text-gray-500 hover:text-gray-900 shadow-sm"
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>

          {/* Export Report */}
          <button
            onClick={handleExportCSV}
            disabled={filteredApplications.length === 0}
            className="flex items-center gap-2 bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-30 disabled:cursor-not-allowed px-5 py-3.5 rounded-2xl text-xs font-bold transition-all shadow-sm active:scale-95 whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Main Content Table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-24 text-center">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-sm font-semibold text-gray-400">Inventorying submissions...</p>
        </div>
      ) : (
        <div className="bg-white rounded-4xl border border-gray-100 shadow-sm overflow-hidden overflow-x-auto relative">
          <table className="w-full text-left border-collapse min-w-225">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-8 py-6 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Applicant Details</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Position & Qualification</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Status Stage</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Applied On</th>
                <th className="px-8 py-6 text-right text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              <AnimatePresence mode="popLayout">
                {currentItems.map((app, i) => (
                  <motion.tr
                    key={app.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ delay: i * 0.05 }}
                    className="group hover:bg-gray-50/50 transition-all cursor-default"
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleStar(app.id, app.starred || false);
                          }}
                          className="p-1.5 hover:text-amber-500 transition-colors text-gray-300 cursor-pointer"
                          title={app.starred ? "Unstar candidate" : "Star candidate"}
                        >
                          <Star size={16} className={app.starred ? "fill-amber-400 text-amber-500" : ""} />
                        </button>
                        <div className="w-12 h-12 rounded-2xl bg-white border border-gray-100 text-gray-400 font-bold flex items-center justify-center text-lg shadow-sm group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-all duration-500 shrink-0">
                          {app.fullName.charAt(0)}
                        </div>
                        <div className="space-y-0.5 min-w-0">
                          <Link href={`/admin/careers/${app.id}`} className="text-[15px] font-bold text-gray-900 leading-none block truncate hover:text-blue-600 transition-colors">
                            {app.fullName}
                          </Link>
                          <span className="text-[10px] font-mono font-black text-brand-accent uppercase tracking-widest block">{app.appId}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-gray-900">{app.position}</p>
                        <p className="text-[11px] font-semibold text-gray-400 flex items-center gap-2 truncate">
                          <Briefcase size={12} />
                          {app.qualification} ({app.experience})
                        </p>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${statusColors[app.status]}`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <p className="text-xs font-bold text-gray-900">{formatDate(app.createdAt)}</p>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Link
                          href={`/admin/careers/${app.id}`}
                          className="w-9 h-9 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-blue-600 hover:border-blue-600 transition-all shadow-sm"
                          title="View Application Details"
                        >
                          <Eye size={16} />
                        </Link>
                        <a
                          href={`mailto:${app.email}`}
                          className="w-9 h-9 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-blue-600 hover:border-blue-600 transition-all shadow-sm"
                          title="Email Candidate"
                        >
                          <Mail size={16} />
                        </a>
                        <button
                          onClick={() => handleCopyPhone(app.phone, app.id)}
                          className="w-9 h-9 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-blue-600 hover:border-blue-600 transition-all shadow-sm relative"
                          title="Copy Phone Number"
                        >
                          {copiedId === app.id ? <Check size={16} className="text-emerald-500" /> : <Copy size={16} />}
                        </button>
                        {app.resumeURL ? (
                          <a
                            href={app.resumeURL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-9 h-9 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-purple-600 hover:border-purple-600 transition-all shadow-sm"
                            title="Download/Open Resume"
                          >
                            <Download size={16} />
                          </a>
                        ) : (
                          <div
                            className="w-9 h-9 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-300 cursor-not-allowed"
                            title={app.status === "Uploading Resume..." ? "Resume currently uploading..." : "Resume upload failed"}
                          >
                            <Download size={16} />
                          </div>
                        )}
                        <button
                          onClick={() => updateStatus(app.id, "Screening")}
                          disabled={!app.resumeURL || app.status === "Screening"}
                          className="w-9 h-9 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-emerald-600 hover:border-emerald-600 disabled:opacity-30 disabled:hover:border-gray-100 disabled:hover:text-gray-400 transition-all shadow-sm"
                          title="Move to Screening"
                        >
                          <CheckCircle size={16} className="text-emerald-500" />
                        </button>
                        <button
                          onClick={() => updateStatus(app.id, "Rejected")}
                          disabled={!app.resumeURL || app.status === "Rejected" || mockRole === "Recruiter"}
                          className="w-9 h-9 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-red-600 hover:border-red-600 disabled:opacity-30 disabled:hover:border-gray-100 disabled:hover:text-gray-400 transition-all shadow-sm disabled:cursor-not-allowed"
                          title={mockRole === "Recruiter" ? "Rejected action restricted to Manager/Admin" : "Reject Candidate"}
                        >
                          <Ban size={16} className="text-red-500" />
                        </button>
                        <button
                          onClick={() => deleteApplication(app.id)}
                          disabled={mockRole !== "Admin"}
                          className="w-9 h-9 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-red-600 hover:border-red-600 disabled:opacity-30 disabled:hover:border-gray-100 disabled:hover:text-gray-400 transition-all shadow-sm disabled:cursor-not-allowed"
                          title={mockRole !== "Admin" ? "Delete restricted to Admin" : "Delete Application"}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>

          {filteredApplications.length === 0 && (
            <div className="p-24 flex flex-col items-center justify-center text-center">
              <div className="w-24 h-24 rounded-4xl bg-gray-50 flex items-center justify-center border border-gray-100 mb-6 text-gray-200">
                <PackageSearch size={48} />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">No applications found</h3>
              <p className="text-xs font-semibold text-gray-400 max-w-xs uppercase tracking-widest">Adjust filters or modify keyword queries.</p>
            </div>
          )}
        </div>
      )}

      {/* Pagination */}
      {!loading && filteredApplications.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-4 px-2">
          <p className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em]">
            Inventorying {currentItems.length} of {filteredApplications.length} Entries
          </p>
          <div className="flex items-center gap-3">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              className="w-11 h-11 rounded-2xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-900 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="px-6 h-11 flex items-center rounded-2xl bg-white border border-gray-100 text-[10px] font-black uppercase text-gray-400 tracking-widest shadow-inner">
              Index {currentPage} / {totalPages || 1}
            </div>
            <button
              disabled={currentPage === totalPages || totalPages === 0}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              className="w-11 h-11 rounded-2xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-900 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}

      {/* Details Drawer */}
      <AnimatePresence>
        {selectedApp && (() => {
          const displayApp = applications.find(a => a.id === selectedApp.id) || selectedApp;
          return (
            <div className="fixed inset-0 z-100 flex justify-end">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedApp(null)}
                className="fixed inset-0 bg-black/15 backdrop-blur-md"
              />
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 30, stiffness: 300 }}
                className="relative w-full max-w-xl bg-white h-screen shadow-2xl flex flex-col p-8 md:p-10 border-l border-gray-100 z-10 overflow-y-auto"
              >
                {/* Header */}
                <div className="flex items-center justify-between pb-6 border-b border-gray-50 mb-8">
                  <div>
                    <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${statusColors[displayApp.status]} mb-2 inline-block`}>
                      {displayApp.status}
                    </span>
                    <h3 className="text-2xl font-black text-gray-900">{displayApp.fullName}</h3>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">{displayApp.appId} • {displayApp.position}</p>
                  </div>
                  <button
                    onClick={() => setSelectedApp(null)}
                    className="p-2 text-gray-400 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Status Update Actions */}
                <div className="mb-8 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-3">Update Applicant Status</p>
                  <div className="flex flex-wrap gap-2">
                    {(["New", "Shortlisted", "Interview", "Hired", "Rejected"] as const).map(s => {
                      const isActionDisabled = !displayApp.resumeURL || displayApp.status === "Uploading Resume..." || displayApp.status === "Resume Upload Failed";
                      return (
                        <button
                          key={s}
                          disabled={isActionDisabled}
                          onClick={() => updateStatus(displayApp.id, s)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border active:scale-95 ${
                            displayApp.status === s
                              ? "bg-blue-600 border-blue-600 text-white shadow-sm font-black"
                              : "bg-white border-gray-100 text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:hover:bg-white"
                          }`}
                        >
                          {s}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Candidate Info Grid */}
                <div className="space-y-6 flex-1">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400">Phone Number</span>
                      <a href={`tel:${displayApp.phone}`} className="text-sm font-bold text-gray-900 flex items-center gap-1.5 hover:text-blue-600 transition-colors">
                        <Phone size={14} />
                        {displayApp.phone}
                      </a>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400">Email Address</span>
                      <a href={`mailto:${displayApp.email}`} className="text-sm font-bold text-gray-900 flex items-center gap-1.5 hover:text-blue-600 transition-colors">
                        <Mail size={14} />
                        {displayApp.email}
                      </a>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400">Experience</span>
                      <p className="text-sm font-bold text-gray-900">{displayApp.experience}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400">Highest Qualification</span>
                      <p className="text-sm font-bold text-gray-900">{displayApp.qualification}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400">Location</span>
                      <p className="text-sm font-bold text-gray-900">{displayApp.city}, {displayApp.state}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400">Company / College</span>
                      <p className="text-sm font-bold text-gray-900">{displayApp.currentCompanyCollege || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400">Notice Period</span>
                      <p className="text-sm font-bold text-gray-900">{displayApp.noticePeriod || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400">Expected Salary</span>
                      <p className="text-sm font-bold text-gray-900">{displayApp.expectedSalary || "N/A"}</p>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400">Skills / Assets</span>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {displayApp.skills.split(",").map((sk, index) => (
                        <span key={index} className="text-xs font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-gray-50 border border-gray-100 text-gray-700">
                          {sk.trim()}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Social Links */}
                  {(displayApp.linkedin || displayApp.portfolio) && (
                    <div className="flex gap-4">
                      {displayApp.linkedin && (
                        <a
                          href={displayApp.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 p-3 bg-gray-50 border border-gray-100 hover:border-blue-600/30 rounded-xl text-center text-xs font-bold text-gray-700 hover:text-blue-600 transition-all flex items-center justify-center gap-2"
                        >
                          LinkedIn
                          <ExternalLink size={12} />
                        </a>
                      )}
                      {displayApp.portfolio && (
                        <a
                          href={displayApp.portfolio}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 p-3 bg-gray-50 border border-gray-100 hover:border-blue-600/30 rounded-xl text-center text-xs font-bold text-gray-700 hover:text-blue-600 transition-all flex items-center justify-center gap-2"
                        >
                          Portfolio
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  )}

                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block mb-2">Cover Letter</span>
                    <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-xs font-medium text-gray-700 leading-relaxed white-space: pre-wrap">
                      {displayApp.coverLetter}
                    </div>
                  </div>

                  {/* --- PIPELINE ACTION LOG TIMELINE --- */}
                  <div className="p-4 bg-gray-50 border border-gray-100 rounded-2xl">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-gray-400 mb-4 flex items-center gap-1.5">
                      <Clock size={12} />
                      Application Timeline
                    </p>
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0 mt-0.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-900">Application Received</p>
                          <p className="text-[10px] text-gray-400 font-semibold">{new Date(displayApp.createdAt).toLocaleString()}</p>
                        </div>
                      </div>

                      {displayApp.updatedAt && (
                        <div className="flex items-start gap-3">
                          <div className="w-5 h-5 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 shrink-0 mt-0.5">
                            <ArrowRight size={12} />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-gray-900">Status Updated to: {displayApp.status}</p>
                            <p className="text-[10px] text-gray-400 font-semibold">{new Date(displayApp.updatedAt).toLocaleString()}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Resume Attachment Link */}
                  {displayApp.resumeURL ? (
                    <div className="pt-4 border-t border-gray-50">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block mb-3">Resume Attachment</span>
                      <a
                        href={displayApp.resumeURL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-4 bg-purple-50/50 border border-purple-100 hover:bg-purple-50 rounded-2xl text-purple-700 transition-all group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                            <FileText size={18} />
                          </div>
                          <div className="text-left">
                            <p className="text-xs font-bold truncate max-w-xs">{displayApp.resumeFileName}</p>
                            <p className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-wider">Download / Print PDF</p>
                          </div>
                        </div>
                        <Download size={18} className="group-hover:translate-y-0.5 transition-transform" />
                      </a>
                    </div>
                  ) : (
                    <div className="pt-4 border-t border-gray-50">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block mb-3">Resume Attachment</span>
                      <div className="p-4 bg-gray-50 border border-gray-100 text-gray-400 rounded-2xl text-xs font-bold flex items-center gap-2">
                        <Clock size={16} />
                        {displayApp.status === "Uploading Resume..." 
                          ? "Resume file is currently uploading in the background..." 
                          : "Resume file upload failed. Waiting for candidate to retry."}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}
