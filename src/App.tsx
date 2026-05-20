import { useState, useEffect } from "react";
import { UseCase, Department, Rating } from "./types";
import AuthPage from "./components/AuthPage";
import DashboardStats from "./components/DashboardStats";
import IntakeForm from "./components/IntakeForm";
import ScorecardModal from "./components/ScorecardModal";
import { exportToCsv } from "./components/CsvExport";
import { 
  Sparkles, 
  LogOut, 
  Download, 
  RefreshCcw, 
  Search, 
  SlidersHorizontal,
  FolderSync, 
  AlertCircle,
  TrendingUp,
  Sliders,
  AlertTriangle,
  FolderDot
} from "lucide-react";

export default function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("ai_hub_session_token"));
  const [email, setEmail] = useState<string | null>(() => localStorage.getItem("ai_hub_session_email"));
  
  const [useCases, setUseCases] = useState<UseCase[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filters state
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState<string>("All");
  const [filterRec, setFilterRec] = useState<string>("All");
  const [filterStatus, setFilterStatus] = useState<string>("All");

  // Selection state
  const [selectedUseCase, setSelectedUseCase] = useState<UseCase | null>(null);
  const [resetting, setResetting] = useState(false);

  // Fetch opportunities
  const fetchUseCases = async (activeToken: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tasks", {
        headers: {
          Authorization: `Bearer ${activeToken}`
        }
      });
      if (!res.ok) {
        if (res.status === 401) {
          // Token expired or invalid
          handleLogout();
          throw new Error("Session expired. Please log in again.");
        }
        const errData = await res.json();
        throw new Error(errData.error || "Failed to load triage initiatives.");
      }
      const data = await res.json();
      setUseCases(data);
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchUseCases(token);
    }
  }, [token]);

  const handleAuthSuccess = (newToken: string, userEmail: string) => {
    localStorage.setItem("ai_hub_session_token", newToken);
    localStorage.setItem("ai_hub_session_email", userEmail);
    setToken(newToken);
    setEmail(userEmail);
  };

  const handleLogout = async () => {
    if (token) {
      try {
        await fetch("/api/auth/logout", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
      } catch (e) {
        // Safe to ignore
      }
    }
    localStorage.removeItem("ai_hub_session_token");
    localStorage.removeItem("ai_hub_session_email");
    setToken(null);
    setEmail(null);
    setUseCases([]);
  };

  const handleResetUseCases = async () => {
    if (!token) return;
    if (!window.confirm("Are you sure you want to revert to the 30 standard template opportunities? This will erase custom scores and additions.")) {
      return;
    }

    setResetting(true);
    try {
      const res = await fetch("/api/tasks/reset", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) {
        throw new Error("Reset operation failed.");
      }
      const data = await res.json();
      setUseCases(data.useCases || []);
      setSelectedUseCase(null);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setResetting(false);
    }
  };

  const handleAddTaskSuccess = (newUseCase: UseCase) => {
    setUseCases(prev => [newUseCase, ...prev]);
  };

  const handleUpdateTaskSuccess = (updatedUseCase: UseCase) => {
    setUseCases(prev => prev.map(u => u.id === updatedUseCase.id ? updatedUseCase : u));
    // If the currently open modal use case got updated, refresh selected state
    if (selectedUseCase && selectedUseCase.id === updatedUseCase.id) {
      setSelectedUseCase(updatedUseCase);
    }
  };

  const handleDeleteTaskSuccess = (deletedId: string) => {
    setUseCases(prev => prev.filter(u => u.id !== deletedId));
    setSelectedUseCase(null);
  };

  if (!token || !email) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  // Pure Client Side dynamic filtering logic
  const filteredUseCases = useCases.filter(uc => {
    const matchesSearch = 
      uc.title.toLowerCase().includes(search.toLowerCase()) ||
      uc.description.toLowerCase().includes(search.toLowerCase()) ||
      (uc.targetTools && uc.targetTools.toLowerCase().includes(search.toLowerCase()));

    const matchesDept = filterDept === "All" || uc.department === filterDept;
    
    const matchesRec = filterRec === "All" || uc.recommendation === filterRec;

    const matchesStatus = filterStatus === "All" || uc.status === filterStatus;

    return matchesSearch && matchesDept && matchesRec && matchesStatus;
  });

  // Small helper for badge coloring in directory grid
  const getBadgeStyles = (rec?: string) => {
    switch (rec) {
      case "PURSUE":
        return {
          bg: "bg-emerald-50 text-emerald-800 border-emerald-200/60",
          dot: "bg-emerald-500",
          icon: TrendingUp
        };
      case "PILOT":
        return {
          bg: "bg-indigo-50 text-indigo-800 border-indigo-200/60",
          dot: "bg-indigo-500",
          icon: Sliders
        };
      case "REFINE":
        return {
          bg: "bg-amber-50 text-amber-800 border-amber-200/60",
          dot: "bg-amber-500",
          icon: AlertTriangle
        };
      case "PARK":
        return {
          bg: "bg-slate-100 text-slate-700 border-slate-200",
          dot: "bg-slate-400",
          icon: FolderDot
        };
      default:
        return {
          bg: "bg-slate-50 text-slate-400 border-slate-100 border-dashed",
          dot: "bg-slate-300",
          icon: FolderSync
        };
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between" id="app-root">
      {/* Decorative corporate top border line */}
      <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-600 w-full" />

      {/* Corporate Dashboard Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          
          {/* Logo & Headline */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-slate-900 rounded-xl border border-slate-950 flex items-center justify-center text-emerald-400">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-slate-900 font-sans leading-none">
                AI Opportunity Hub
              </h1>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5 uppercase tracking-wider">
                IT PRIORITIZATION DIRECTORY
              </p>
            </div>
          </div>

          {/* Core Session Admin Toolbar Actions */}
          <div className="flex items-center gap-3" id="toolbar-actions">
            
            {/* Quick pre-seeded Reset */}
            <button
              onClick={handleResetUseCases}
              disabled={resetting}
              className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
              title="Reset workspace back to original 30 Canvas ideas"
              id="reset-canvas-btn"
            >
              <RefreshCcw className={`w-3.5 h-3.5 text-slate-500 ${resetting ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Reset Standard Template</span>
            </button>

            {/* Export CSV tool */}
            <button
              onClick={() => exportToCsv(filteredUseCases)}
              className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              title="Export filtered directory layout row items to CSV file"
              id="export-csv-btn"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>

            <div className="h-6 w-px bg-slate-200" />

            {/* User credentials & Logout */}
            <div className="flex items-center gap-2.5">
              <div className="hidden md:flex flex-col text-right">
                <span className="text-xs font-semibold text-slate-800 leading-none">Session Active</span>
                <span className="text-[10px] text-slate-500 font-mono mt-0.5">{email}</span>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-transparent hover:border-rose-100 rounded-lg transition-all cursor-pointer"
                title="Disconnect from Priorities Hub"
                id="logout-btn"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Main Workspace Arena */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 space-y-8">
        
        {/* Error notification bar */}
        {error && (
          <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-sm flex gap-3 items-center" id="global-error">
            <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
            <span className="leading-snug">{error}</span>
            <button 
              onClick={() => fetchUseCases(token)} 
              className="text-xs font-bold text-rose-800 underline ml-auto cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Dynamic visual KPI analytics charts */}
        <DashboardStats useCases={useCases} />

        {/* Directory header line & Idea logging launcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5 pt-2">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-slate-900" id="case-directory-title">
              Demands Evaluation Directory
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Select any initiative cards down below to scorecard ratings or delete them contextually.
            </p>
          </div>

          {/* New Custom idea Intake Modal trigger */}
          <IntakeForm token={token} onAddSuccess={handleAddTaskSuccess} />
        </div>

        {/* Directory Filters bar */}
        <div className="bg-white border border-slate-200 px-5 py-4.5 rounded-xl space-y-4" id="directory-filters">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            
            {/* Search Box inputs */}
            <div className="md:col-span-4 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by Title, description, or tools..."
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50/50 hover:bg-slate-50 focus:outline-hidden focus:border-slate-400 focus:bg-white focus:ring-1 focus:ring-slate-400 transition-all text-slate-900"
              />
            </div>

            {/* Department dropdown */}
            <div className="md:col-span-3">
              <div className="flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Department</label>
              </div>
              <select
                value={filterDept}
                onChange={(e) => setFilterDept(e.target.value)}
                className="w-full mt-1.5 text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-2 focus:outline-hidden text-slate-700 font-medium"
              >
                <option value="All">All Corporate Division Scope</option>
                <option value="IT">IT Division</option>
                <option value="HR">HR Division</option>
                <option value="Finance">Finance Division</option>
                <option value="Marketing">Marketing Division</option>
                <option value="Sales">Sales Division</option>
                <option value="Admin">Admin & Operations</option>
                <option value="Other">Other Miscellaneous</option>
              </select>
            </div>

            {/* Triage Recommendation decision type */}
            <div className="md:col-span-3">
              <div className="flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Triage Recommendation</label>
              </div>
              <select
                value={filterRec}
                onChange={(e) => setFilterRec(e.target.value)}
                className="w-full mt-1.5 text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-2 focus:outline-hidden text-slate-700 font-medium"
              >
                <option value="All">All Matrix Triage Category</option>
                <option value="PURSUE">PURSUE (High ROI/Certainty)</option>
                <option value="PILOT">PILOT (High Potential & Risk)</option>
                <option value="REFINE">REFINE (High Hurdle / Review)</option>
                <option value="PARK">PARK (Low Margin / Shelfed)</option>
              </select>
            </div>

            {/* Evaluation checklist status filter */}
            <div className="md:col-span-2">
              <div className="flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Evaluation State</label>
              </div>
              <div className="grid grid-cols-3 gap-1 p-0.5 bg-slate-100 rounded-lg mt-1.5">
                {[
                  { value: "All", text: "All" },
                  { value: "Unevaluated", text: "New" },
                  { value: "Evaluated", text: "Done" }
                ].map(item => (
                  <button
                    key={item.value}
                    onClick={() => setFilterStatus(item.value)}
                    className={`py-1 text-center text-[10px] font-bold rounded-md select-none transition-all ${
                      filterStatus === item.value 
                        ? "bg-white text-slate-900 shadow-xs" 
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    {item.text}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Counts of active filter matches */}
          <div className="flex justify-between items-center text-[11px] text-slate-400 border-t border-slate-100 pt-3">
            <span>
              Showing <b className="text-slate-700">{filteredUseCases.length}</b> of <b className="text-slate-700">{useCases.length}</b> opportunities matching search filters
            </span>
            {search || filterDept !== "All" || filterRec !== "All" || filterStatus !== "All" ? (
              <button
                onClick={() => {
                  setSearch("");
                  setFilterDept("All");
                  setFilterRec("All");
                  setFilterStatus("All");
                }}
                className="text-emerald-600 hover:text-emerald-700 font-bold underline cursor-pointer"
              >
                Clear all active search filters
              </button>
            ) : null}
          </div>
        </div>

        {/* Grid display list of evaluate initiatives */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white border border-slate-200 rounded-xl">
            <span className="w-8 h-8 border-4 border-emerald-500/10 border-t-emerald-500 rounded-full animate-spin" />
            <p className="text-xs text-slate-400 font-mono mt-3.5">Assembling directory portfolio data...</p>
          </div>
        ) : filteredUseCases.length === 0 ? (
          <div className="text-center py-16 px-6 bg-white border border-slate-200 rounded-xl" id="empty-directory-panel">
            <FolderSync className="w-10 h-10 text-slate-300 mx-auto mb-4" />
            <h4 className="text-sm font-bold text-slate-800">No initiatives match filters</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 leading-snug">
              Modify search settings or tap Submit Opportunity to log key target demands received from departments.
            </p>
            {useCases.length === 0 && (
              <button
                onClick={handleResetUseCases}
                className="mt-4 px-3.5 py-1.5 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-lg transition-all"
              >
                Load the 30 standard Strategy Canvas quick-wins
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="usecase-grid">
            {filteredUseCases.map((uc) => {
              const bgBadge = getBadgeStyles(uc.recommendation);
              const BadgeIcon = bgBadge.icon;
              return (
                <div
                  key={uc.id}
                  onClick={() => setSelectedUseCase(uc)}
                  className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-xl hover:border-slate-300/80 transition-all cursor-pointer flex flex-col justify-between group"
                  id={`task-card-${uc.id}`}
                >
                  <div className="space-y-3">
                    
                    {/* Header: Dept Tag & Triage outcomes */}
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-500 font-mono bg-slate-100 px-2 py-0.5 rounded">
                        {uc.department} Div.
                      </span>

                      {/* Priorities badge layout */}
                      <span className={`px-2 py-0.5 rounded-md font-bold uppercase font-mono flex items-center gap-1 border ${bgBadge.bg}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${bgBadge.dot}`} />
                        <span>{uc.recommendation && uc.status === "Evaluated" ? uc.recommendation : "Unevaluated"}</span>
                      </span>
                    </div>

                    {/* Title & Description excerpt */}
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 leading-snug transition-colors line-clamp-1">
                        {uc.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1.5 leading-relaxed line-clamp-3">
                        {uc.description}
                      </p>
                    </div>

                  </div>

                  {/* Footer metadata block */}
                  <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between">
                    {/* Proposed target tooling */}
                    <span className="text-[10px] text-slate-400 font-mono truncate max-w-36">
                      {uc.targetTools ? `Stack: ${uc.targetTools}` : "No tool specified"}
                    </span>

                    {/* Tiny scorecards mini pill */}
                    {uc.status === "Evaluated" && uc.scores ? (
                      <div className="flex items-center gap-1.5 text-[9px] font-mono font-medium text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                        <span title="Reach">R:{uc.scores.reach[0]}</span>
                        <span className="text-slate-300">|</span>
                        <span title="Impact">I:{uc.scores.impact[0]}</span>
                        <span className="text-slate-300">|</span>
                        <span title="Feasibility">F:{uc.scores.feasibility[0]}</span>
                      </div>
                    ) : (
                      <span className="text-[10px] text-emerald-600 font-bold hover:underline">
                        Start Triage →
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </main>

      {/* Slide score overlay modal portal */}
      <ScorecardModal
        useCase={selectedUseCase}
        onClose={() => setSelectedUseCase(null)}
        onUpdateSuccess={handleUpdateTaskSuccess}
        onDeleteSuccess={handleDeleteTaskSuccess}
        token={token}
      />

      {/* Persistent global footer credits */}
      <footer className="bg-white border-t border-slate-200 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row items-center justify-between text-[11px] text-slate-400 font-mono gap-3">
          <p>© 2026 AI Opportunity Hub • Private CIO and IT Enterprise console.</p>
          <p>Powered by Node.js, Express, React, and Antigravity builder.</p>
        </div>
      </footer>
    </div>
  );
}
