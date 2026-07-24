"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  Mail,
  Phone,
  Briefcase,
  MapPin,
  Calendar,
  DollarSign,
  Award,
  Send,
  Plus,
  Trash2,
  Download,
  ExternalLink,
  FileText,
  Clock,
  AlertTriangle,
  Loader2,
  MessageSquare,
  FileCode,
  UserCheck,
  Star
} from "lucide-react";
import { db } from "@/app/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";

interface Note {
  id: string;
  author: string;
  text: string;
  createdAt: number;
}

interface EmailLog {
  id: string;
  type: string;
  subject: string;
  body: string;
  sentAt: number;
  sender: string;
}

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
  notes?: Note[];
  emailLogs?: EmailLog[];
}

const statusColors: Record<string, string> = {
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

const stages = ["New", "Screening", "Technical", "HR", "Offer", "Hired", "Rejected"] as const;

export default function ApplicantProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [applicant, setApplicant] = useState<CareerApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"profile" | "resume" | "email">("profile");

  // Mock Access Control Role
  const [mockRole, setMockRole] = useState<"Admin" | "HR Manager" | "Recruiter">("Admin");

  // Note States
  const [noteText, setNoteText] = useState("");
  const [isSubmittingNote, setIsSubmittingNote] = useState(false);

  // Email States
  const [emailTemplate, setEmailTemplate] = useState<"invitation" | "rejection" | "custom">("invitation");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailStatus, setEmailStatus] = useState<{ success?: boolean; error?: string } | null>(null);

  // Sync role from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const role = localStorage.getItem("vtx_mock_role") as "Admin" | "HR Manager" | "Recruiter" | null;
      if (role) setMockRole(role);
    }
  }, []);

  // Sync Candidate Document Realtime
  useEffect(() => {
    setLoading(true);
    const docRef = doc(db, "careerApplications", id);
    const unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setApplicant({ id: docSnap.id, ...docSnap.data() } as CareerApplication);
        } else {
          setApplicant(null);
        }
        setLoading(false);
      },
      (err) => {
        console.warn("Firestore collection direct read failed, fetching via backend:", err.message);
        // Fallback
        fetch("/api/admin/careers")
          .then((res) => res.json())
          .then((data: CareerApplication[]) => {
            const found = data.find((a) => a.id === id);
            if (found) {
              setApplicant(found);
            }
            setLoading(false);
          })
          .catch((e) => {
            console.error("Candidate fetch failure:", e);
            setLoading(false);
          });
      }
    );

    return () => unsubscribe();
  }, [id]);

  // Set default templates when template selection shifts
  useEffect(() => {
    if (!applicant) return;
    if (emailTemplate === "invitation") {
      setEmailSubject(`Interview Invitation - VEXA TECH Recruitment`);
      setEmailBody(
        `Dear ${applicant.fullName},\n\nThank you for applying for the ${applicant.position} role at VEXA TECH. We were impressed by your profile and would love to schedule an interview with you.\n\nDate: [Enter Date]\nTime: [Enter Time]\nFormat: Google Meet (Video Call)\n\nPlease let us know your availability by replying to this email.\n\nBest Regards,\nThe VEXA TECH Hiring Team`
      );
    } else if (emailTemplate === "rejection") {
      setEmailSubject(`Application Update - VEXA TECH`);
      setEmailBody(
        `Dear ${applicant.fullName},\n\nThank you for your interest in VEXA TECH and for taking the time to apply for the ${applicant.position} position.\n\nWe received a large number of applications from qualified candidates. After careful consideration, we regret to inform you that we will not be moving forward with your application at this time.\n\nWe will keep your details on file and reach out if a future opportunity aligns with your profile.\n\nBest Regards,\nThe VEXA TECH Hiring Team`
      );
    } else {
      setEmailSubject("");
      setEmailBody("");
    }
    setEmailStatus(null);
  }, [emailTemplate, applicant]);

  // Actions
  const handleToggleStar = async () => {
    if (!applicant) return;
    try {
      await fetch("/api/admin/careers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: applicant.id, action: "toggle_star", starred: !applicant.starred }),
      });
    } catch (e) {
      console.error("Star failed:", e);
    }
  };

  const handleUpdateStatus = async (newStatus: CareerApplication["status"]) => {
    if (!applicant) return;
    if (mockRole === "Recruiter" && (newStatus === "Hired" || newStatus === "Rejected")) {
      alert("Permission Denied: Recruiters cannot change status to Hired or Rejected.");
      return;
    }

    try {
      await fetch("/api/admin/careers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: applicant.id, status: newStatus }),
      });
    } catch (e) {
      console.error("Failed to update status:", e);
    }
  };

  const handleDeleteApplicant = async () => {
    if (mockRole !== "Admin") {
      alert("Permission Denied: Only Admins can permanently delete application records.");
      return;
    }
    if (!window.confirm("Are you sure you want to permanently delete this candidate application? This action is irreversible.")) return;

    try {
      const res = await fetch(`/api/admin/careers?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        router.push("/admin/careers");
      }
    } catch (e) {
      console.error("Delete failed:", e);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicant || !noteText.trim()) return;
    setIsSubmittingNote(true);

    try {
      const res = await fetch("/api/admin/careers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: applicant.id,
          action: "add_note",
          noteText: noteText.trim(),
          author: `${mockRole} (Staff)`,
        }),
      });

      if (res.ok) {
        setNoteText("");
      }
    } catch (e) {
      console.error("Failed to append note:", e);
    } finally {
      setIsSubmittingNote(false);
    }
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicant || !emailSubject.trim() || !emailBody.trim()) return;
    if (mockRole === "Recruiter") {
      alert("Permission Denied: Recruiters cannot send custom email notifications.");
      return;
    }
    setIsSendingEmail(true);
    setEmailStatus(null);

    try {
      const res = await fetch("/api/admin/careers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: applicant.id,
          action: "send_email",
          template: emailTemplate,
          subject: emailSubject.trim(),
          body: emailBody.trim(),
          sender: `${mockRole} (Staff)`,
        }),
      });

      if (res.ok) {
        setEmailStatus({ success: true });
        setEmailBody("");
        setEmailSubject("");
      } else {
        const err = await res.json();
        setEmailStatus({ error: err.error || "Failed to dispatch email notification." });
      }
    } catch (err) {
      console.error("Email API crash:", err);
      setEmailStatus({ error: "An unexpected error occurred while sending email." });
    } finally {
      setIsSendingEmail(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-24 text-center">
        <Loader2 size={40} className="animate-spin text-blue-600 mb-4" />
        <p className="text-sm font-semibold text-gray-400 font-mono">RETRIEVING CANDIDATE RECORD...</p>
      </div>
    );
  }

  if (!applicant) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-12 text-center space-y-6">
        <AlertTriangle size={48} className="text-amber-500" />
        <div>
          <h2 className="text-2xl font-black text-gray-900">Applicant Profile Not Found</h2>
          <p className="text-sm text-gray-400 font-medium mt-2">The requested ID does not exist or has been deleted from the database.</p>
        </div>
        <Link
          href="/admin/careers"
          className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl text-xs font-bold text-gray-700 transition-all shadow-sm"
        >
          <ChevronLeft size={16} />
          Back to Careers List
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 select-none">
      {/* Dynamic Navigation Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-gray-100">
        <div className="space-y-2">
          <Link
            href="/admin/careers"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-gray-950 transition-colors uppercase tracking-wider"
          >
            <ChevronLeft size={14} />
            Back to Careers
          </Link>
          <div className="flex items-center gap-4">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">{applicant.fullName}</h2>
            <button
              onClick={handleToggleStar}
              className="p-2 hover:bg-gray-100 rounded-xl border border-gray-200 text-gray-300 hover:text-amber-500 transition-all active:scale-95"
            >
              <Star size={18} className={applicant.starred ? "fill-amber-400 text-amber-500" : ""} />
            </button>
            <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${statusColors[applicant.status]}`}>
              {applicant.status}
            </span>
          </div>
          <p className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest">{applicant.appId} • Apply position: {applicant.position}</p>
        </div>

        {/* Access controls and deletes */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-white border border-gray-100 px-4 py-2.5 rounded-2xl shadow-xs text-xs font-black flex items-center gap-2">
            <span className="text-gray-400 uppercase tracking-widest">Mock Role:</span>
            <span className="text-blue-600">{mockRole}</span>
          </div>
          <button
            onClick={handleDeleteApplicant}
            disabled={mockRole !== "Admin"}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-red-50 hover:bg-red-100 disabled:opacity-30 disabled:cursor-not-allowed rounded-xl text-xs font-bold text-red-600 border border-red-100 transition-all shadow-xs active:scale-95 cursor-pointer animate-none"
          >
            <Trash2 size={14} />
            Delete Candidate
          </button>
        </div>
      </div>

      {/* Stage Stepper Funnel */}
      <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-xs">
        <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4 flex items-center gap-1.5">
          <UserCheck size={14} />
          Applicant Pipeline Stage
        </h4>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {stages.map((stage) => {
              const isActive = applicant.status === stage;
              const isStageDisabled = !applicant.resumeURL || (mockRole === "Recruiter" && (stage === "Hired" || stage === "Rejected"));

              return (
                <button
                  key={stage}
                  disabled={isStageDisabled}
                  onClick={() => handleUpdateStatus(stage)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all active:scale-95 cursor-pointer ${
                    isActive
                      ? "bg-blue-600 text-white border-blue-600 font-black shadow-md shadow-blue-100"
                      : "bg-white text-gray-600 border-gray-100 hover:bg-gray-50 disabled:opacity-30 disabled:hover:bg-white"
                  }`}
                  title={mockRole === "Recruiter" && (stage === "Hired" || stage === "Rejected") ? "Requires HR Manager/Admin" : `Set to ${stage}`}
                >
                  {stage}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Panel layout splits */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Left column (Core Details & Content Tabs) */}
        <div className="xl:col-span-2 space-y-8">
          {/* Tab Selection */}
          <div className="flex border-b border-gray-200 gap-6">
            {(["profile", "resume", "email"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={`pb-4 text-xs font-black uppercase tracking-widest border-b-2 transition-all cursor-pointer ${
                  activeTab === t
                    ? "border-b-blue-600 text-blue-600 font-black"
                    : "border-b-transparent text-gray-400 hover:text-gray-900"
                }`}
              >
                {t === "profile" ? "Overview Profile" : t === "resume" ? "Resume PDF Preview" : "Email Portal"}
              </button>
            ))}
          </div>

          {/* Tab Views */}
          {activeTab === "profile" && (
            <div className="bg-white border border-gray-100 rounded-[2rem] p-8 md:p-10 shadow-xs space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 shrink-0">
                    <Phone size={18} />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 font-bold">Phone Number</span>
                    <a href={`tel:${applicant.phone}`} className="text-sm font-bold text-gray-900 block hover:text-blue-600 transition-colors">
                      {applicant.phone}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 shrink-0">
                    <Mail size={18} />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 font-bold">Email Address</span>
                    <a href={`mailto:${applicant.email}`} className="text-sm font-bold text-gray-900 block hover:text-blue-600 transition-colors">
                      {applicant.email}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 shrink-0">
                    <Briefcase size={18} />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 font-bold">Experience (LPA)</span>
                    <p className="text-sm font-bold text-gray-900">{applicant.experience}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 shrink-0">
                    <Award size={18} />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 font-bold">Highest Qualification</span>
                    <p className="text-sm font-bold text-gray-900">{applicant.qualification}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 shrink-0">
                    <MapPin size={18} />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 font-bold">Location</span>
                    <p className="text-sm font-bold text-gray-900">{applicant.city}, {applicant.state}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 shrink-0">
                    <Award size={18} />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 font-bold">Company / College</span>
                    <p className="text-sm font-bold text-gray-900">{applicant.currentCompanyCollege || "N/A"}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 shrink-0">
                    <Calendar size={18} />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 font-bold">Notice Period</span>
                    <p className="text-sm font-bold text-gray-900">{applicant.noticePeriod || "N/A"}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 shrink-0">
                    <DollarSign size={18} />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 font-bold">Expected Salary</span>
                    <p className="text-sm font-bold text-gray-900">{applicant.expectedSalary || "N/A"}</p>
                  </div>
                </div>
              </div>

              {/* Skills Tags Cloud */}
              <div className="pt-6 border-t border-gray-100">
                <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 font-bold block mb-2.5">Skills Tag Cloud</span>
                <div className="flex flex-wrap gap-2">
                  {applicant.skills.split(",").map((sk, index) => (
                    <span
                      key={index}
                      className="text-xs font-mono font-bold uppercase tracking-wider px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-100 text-gray-700"
                    >
                      {sk.trim()}
                    </span>
                  ))}
                </div>
              </div>

              {/* Cover Letter */}
              <div className="pt-6 border-t border-gray-100">
                <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 font-bold block mb-2.5">Cover Letter / Statement</span>
                <div className="p-6 bg-gray-50 border border-gray-100/50 rounded-2xl text-xs font-medium text-gray-700 leading-relaxed whitespace-pre-wrap font-sans">
                  {applicant.coverLetter}
                </div>
              </div>

              {/* Social URLs */}
              {(applicant.linkedin || applicant.portfolio) && (
                <div className="pt-6 border-t border-gray-100 flex gap-4">
                  {applicant.linkedin && (
                    <a
                      href={applicant.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 p-4 bg-gray-50 hover:bg-blue-50/10 border border-gray-100 hover:border-blue-600/30 rounded-2xl text-xs font-bold text-gray-700 hover:text-blue-600 transition-all flex items-center justify-center gap-2"
                    >
                      LinkedIn Profile
                      <ExternalLink size={12} />
                    </a>
                  )}
                  {applicant.portfolio && (
                    <a
                      href={applicant.portfolio}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 p-4 bg-gray-50 hover:bg-blue-50/10 border border-gray-100 hover:border-blue-600/30 rounded-2xl text-xs font-bold text-gray-700 hover:text-blue-600 transition-all flex items-center justify-center gap-2"
                    >
                      Portfolio / GitHub
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === "resume" && (
            <div className="bg-white border border-gray-100 rounded-[2rem] p-6 shadow-xs flex flex-col space-y-6">
              {/* Header triggers */}
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-gray-900">{applicant.resumeFileName}</h4>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">Resume attachment container</p>
                </div>
                <div className="flex items-center gap-3">
                  <a
                    href={applicant.resumeURL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-100 hover:text-gray-950 transition-colors shadow-xs"
                  >
                    <ExternalLink size={14} />
                    Open In New Tab
                  </a>
                  <a
                    href={applicant.resumeURL}
                    download={applicant.resumeFileName}
                    className="flex items-center gap-1.5 px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold hover:bg-purple-700 transition-colors shadow-xs"
                  >
                    <Download size={14} />
                    Download PDF
                  </a>
                </div>
              </div>

              {/* Built-in PDF iframe preview */}
              {applicant.resumeURL ? (
                <div className="w-full h-150 rounded-2xl overflow-hidden border border-gray-100 bg-gray-50 shadow-inner relative flex items-center justify-center">
                  <iframe
                    src={`${applicant.resumeURL}#toolbar=0&navpanes=0`}
                    className="w-full h-full border-none z-10"
                    title="PDF Resume Previewer"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center space-y-2.5 text-gray-400 p-8 text-center bg-gray-50">
                    <FileText size={40} className="text-purple-300" />
                    <p className="text-xs font-bold text-gray-700">Displaying Resume Document</p>
                    <p className="text-[10px] text-gray-400 font-medium max-w-xs">
                      If the preview is blocked or doesn&apos;t load, click &quot;Open In New Tab&quot; to review the PDF file.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-12 text-center border border-dashed border-gray-200 rounded-2xl text-gray-400">
                  <FileCode size={32} className="mx-auto mb-3" />
                  <p className="text-xs font-bold">No resume URL available</p>
                </div>
              )}
            </div>
          )}

          {activeTab === "email" && (
            <div className="bg-white border border-gray-100 rounded-[2rem] p-8 md:p-10 shadow-xs space-y-8">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Email Notification Center</h3>
                <p className="text-xs text-gray-400 font-medium mt-1">Compose and send emails directly to the applicant.</p>
              </div>

              {/* Send Mail Form */}
              <form onSubmit={handleSendEmail} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 block mb-1">Email Template</label>
                    <select
                      value={emailTemplate}
                      onChange={(e) => setEmailTemplate(e.target.value as "invitation" | "rejection" | "custom")}
                      disabled={mockRole === "Recruiter"}
                      className="bg-white border border-gray-100 rounded-xl px-3 py-2 text-xs font-bold shadow-xs outline-none cursor-pointer text-gray-700 hover:text-gray-900 w-full disabled:opacity-40"
                    >
                      <option value="invitation">Interview Invitation</option>
                      <option value="rejection">Rejection Email</option>
                      <option value="custom">Blank (Custom Email)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 block mb-1">Recipient</label>
                    <div className="text-xs font-bold text-gray-800 bg-white border border-gray-100 rounded-xl px-3 py-2 select-text truncate">
                      {applicant.email}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 block">Email Subject</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter email subject line..."
                    className="w-full bg-gray-50 border border-transparent rounded-2xl px-5 py-3.5 text-xs font-bold outline-none focus:bg-white focus:border-blue-600/30 transition-all shadow-inner text-gray-900 placeholder-gray-300"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    disabled={mockRole === "Recruiter" || isSendingEmail}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 block">Email Message Body</label>
                  <textarea
                    required
                    rows={8}
                    placeholder="Compose message details..."
                    className="w-full bg-gray-50 border border-transparent rounded-2xl px-5 py-3.5 text-xs font-medium outline-none focus:bg-white focus:border-blue-600/30 transition-all shadow-inner text-gray-700 leading-relaxed placeholder-gray-300"
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    disabled={mockRole === "Recruiter" || isSendingEmail}
                  />
                </div>

                {emailStatus && (
                  <div
                    className={`p-4 rounded-xl border text-xs font-bold ${
                      emailStatus.success
                        ? "bg-emerald-50 border-emerald-100 text-emerald-600"
                        : "bg-red-50 border-red-100 text-red-600"
                    }`}
                  >
                    {emailStatus.success
                      ? "✓ Email notification dispatched successfully!"
                      : `⚠️ Error: ${emailStatus.error}`}
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-50">
                  {mockRole === "Recruiter" && (
                    <span className="text-[10px] font-bold text-red-500 mr-auto uppercase tracking-wide">
                      * Sending emails restricted to Managers/Admins.
                    </span>
                  )}
                  <button
                    type="submit"
                    disabled={mockRole === "Recruiter" || isSendingEmail}
                    className="group glass-btn-primary px-6 py-3 rounded-xl text-xs font-bold shadow-sm h-auto justify-center whitespace-nowrap inline-flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isSendingEmail ? "Dispatching..." : "Send Email"}
                    {!isSendingEmail && <Send size={14} />}
                  </button>
                </div>
              </form>

              {/* Email logs tracking history */}
              <div className="pt-6 border-t border-gray-100">
                <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 font-bold block mb-4">Email Logs & Communication History</span>
                <div className="space-y-3">
                  {applicant.emailLogs && applicant.emailLogs.length > 0 ? (
                    applicant.emailLogs.map((log) => (
                      <div key={log.id} className="p-4 bg-gray-50 border border-gray-100/50 rounded-2xl text-xs space-y-2 font-sans">
                        <div className="flex justify-between items-center text-[10px] font-bold text-gray-400">
                          <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded-lg uppercase tracking-wider">
                            {log.type} Sent
                          </span>
                          <span>{new Date(log.sentAt).toLocaleString()}</span>
                        </div>
                        <p className="font-bold text-gray-900">{log.subject}</p>
                        <p className="text-gray-500 font-normal leading-relaxed whitespace-pre-wrap">{log.body}</p>
                        <p className="text-[9px] font-mono text-gray-400 font-bold text-right uppercase tracking-wider">Sender: {log.sender}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-gray-400 italic text-center py-4">No outbound communications logged yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right column (Timeline & Notes Sidebar) */}
        <div className="space-y-8">
          {/* Internal Notes Sidebar */}
          <div className="bg-white border border-gray-100 rounded-[2rem] p-6 shadow-xs flex flex-col space-y-6">
            <div className="border-b border-gray-50 pb-4">
              <h4 className="text-sm font-bold text-gray-900">Internal HR Notes</h4>
              <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Notes visible only to VEXA TECH staff</p>
            </div>

            {/* Note list */}
            <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
              {applicant.notes && applicant.notes.length > 0 ? (
                applicant.notes.map((note) => (
                  <div key={note.id} className="p-4 bg-gray-50 border border-gray-100/50 rounded-2xl text-xs space-y-2">
                    <p className="text-gray-700 font-medium leading-relaxed">{note.text}</p>
                    <div className="flex justify-between items-center text-[9px] font-mono text-gray-400 font-bold uppercase tracking-wider">
                      <span>{note.author}</span>
                      <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-400 space-y-2">
                  <MessageSquare size={24} className="mx-auto text-gray-200" />
                  <p className="text-xs font-semibold italic">No staff notes appended yet</p>
                </div>
              )}
            </div>

            {/* Note Form */}
            <form onSubmit={handleAddNote} className="space-y-3 pt-4 border-t border-gray-50">
              <textarea
                rows={3}
                required
                placeholder="Append internal note details..."
                className="w-full bg-gray-50 border border-transparent rounded-2xl px-4 py-3 text-xs font-medium outline-none focus:bg-white focus:border-blue-600/30 transition-all shadow-inner text-gray-700 leading-relaxed placeholder-gray-300"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                disabled={isSubmittingNote}
              />
              <button
                type="submit"
                disabled={isSubmittingNote || !noteText.trim()}
                className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold transition-all shadow-sm active:scale-98 cursor-pointer"
              >
                {isSubmittingNote ? "Submitting..." : "Append Note"}
                {!isSubmittingNote && <Plus size={14} />}
              </button>
            </form>
          </div>

          {/* Stepper Pipeline timeline */}
          <div className="bg-white border border-gray-100 rounded-[2rem] p-6 shadow-xs space-y-6">
            <div className="border-b border-gray-50 pb-4">
              <h4 className="text-sm font-bold text-gray-900">Application Timeline</h4>
              <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Chronological candidate logs</p>
            </div>

            <div className="space-y-6 pl-2 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
              {/* Submission */}
              <div className="flex items-start gap-4 relative">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0 z-10">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-gray-900">Application Submitted</p>
                  <p className="text-[10px] text-gray-400 font-semibold">{new Date(applicant.createdAt).toLocaleString()}</p>
                </div>
              </div>

              {/* Upload */}
              {applicant.resumeURL && (
                <div className="flex items-start gap-4 relative">
                  <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 shrink-0 z-10">
                    <FileText size={12} />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-gray-900">Resume Uploaded Successfully</p>
                    <p className="text-[10px] text-gray-400 font-semibold">{applicant.resumeFileName}</p>
                  </div>
                </div>
              )}

              {/* Updates log */}
              {applicant.updatedAt && (
                <div className="flex items-start gap-4 relative">
                  <div className="w-6 h-6 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shrink-0 z-10">
                    <Clock size={12} />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-gray-900">Status Updated to: {applicant.status}</p>
                    <p className="text-[10px] text-gray-400 font-semibold">{new Date(applicant.updatedAt).toLocaleString()}</p>
                  </div>
                </div>
              )}

              {/* Emails logged */}
              {applicant.emailLogs &&
                applicant.emailLogs.map((log) => (
                  <div key={log.id} className="flex items-start gap-4 relative">
                    <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0 z-10">
                      <Mail size={12} />
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-gray-900">Outbound {log.type} Sent</p>
                      <p className="text-[10px] text-gray-400 font-semibold">{new Date(log.sentAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
