import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { UseCase, Rating, Scorecard } from "../types";
import { X, Sliders, CheckCircle2, TrendingUp, AlertTriangle, ShieldCheck, Trash2, Edit3, Save } from "lucide-react";

interface ScorecardModalProps {
  useCase: UseCase | null;
  onClose: () => void;
  onUpdateSuccess: (updatedUseCase: UseCase) => void;
  onDeleteSuccess: (deletedId: string) => void;
  token: string;
}

// Client duplicate of calculation algorithm to support real-time previewing
function getLocalRecommendation(reach: Rating, impact: Rating, feasibility: Rating): string {
  if (feasibility === 'High') {
    if (impact === 'High' || impact === 'Medium') {
      return 'PURSUE';
    }
  }
  if (feasibility === 'Medium') {
    if (impact === 'High' || impact === 'Medium') {
      return 'PILOT';
    }
  }
  if (feasibility === 'Low' && impact === 'High') {
    return 'REFINE';
  }
  if (impact === 'Low') {
    return 'PARK';
  }
  if (feasibility === 'Low') {
    return 'REFINE';
  }
  return 'PARK';
}

function getRecommendationLabelAndStyles(rec: string) {
  switch (rec) {
    case "PURSUE":
      return {
        bg: "bg-emerald-50 text-emerald-800 border-emerald-200",
        badge: "bg-emerald-500 text-white",
        desc: "High implementation certainty combined with solid business returns. This is an immediate greenlight initiative to deploy.",
        icon: TrendingUp
      };
    case "PILOT":
      return {
        bg: "bg-indigo-50 text-indigo-800 border-indigo-200",
        badge: "bg-indigo-500 text-white",
        desc: "Promising business returns, but carries moderate technical risk or compliance hurdles. Test first in a small department pilot.",
        icon: Sliders
      };
    case "REFINE":
      return {
        bg: "bg-amber-50 text-amber-800 border-amber-200",
        badge: "bg-amber-500 text-white",
        desc: "Highly desirable business upside, but implementation obstacles are currently excessive. Requires architectural deep technical review.",
        icon: AlertTriangle
      };
    case "PARK":
      return {
        bg: "bg-slate-50 text-slate-800 border-slate-200",
        badge: "bg-slate-500 text-white",
        desc: "Returns are insufficient compared to needed effort. Archive and shelf this initiative for subsequent annual roadmap consideration.",
        icon: X
      };
    default:
      return {
        bg: "bg-slate-50 text-slate-400 border-slate-100",
        badge: "bg-slate-400 text-white",
        desc: "Ratings have not been initialized.",
        icon: X
      };
  }
}

export default function ScorecardModal({
  useCase,
  onClose,
  onUpdateSuccess,
  onDeleteSuccess,
  token,
}: ScorecardModalProps) {
  // Use state variables for form
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [description, setDescription] = useState("");
  const [targetTools, setTargetTools] = useState("");

  const [reach, setReach] = useState<Rating>("Low");
  const [impact, setImpact] = useState<Rating>("Low");
  const [feasibility, setFeasibility] = useState<Rating>("Low");

  const [editMetadata, setEditMetadata] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync state with selected use case
  useEffect(() => {
    if (useCase) {
      setTitle(useCase.title);
      setDepartment(useCase.department);
      setDescription(useCase.description);
      setTargetTools(useCase.targetTools || "");
      
      setReach(useCase.scores?.reach || "Low");
      setImpact(useCase.scores?.impact || "Low");
      setFeasibility(useCase.scores?.feasibility || "Low");
      
      setEditMetadata(false);
      setError(null);
    }
  }, [useCase]);

  if (!useCase) return null;

  const previewRec = getLocalRecommendation(reach, impact, feasibility);
  const recStyle = getRecommendationLabelAndStyles(previewRec);
  const StatusIcon = recStyle.icon;

  const handleApplyScorecard = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      title: title.trim(),
      department: department.trim(),
      description: description.trim(),
      targetTools: targetTools.trim(),
      scores: {
        reach,
        impact,
        feasibility,
      }
    };

    try {
      const res = await fetch(`/api/tasks/${useCase.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update opportunity scorecard.");
      }

      onUpdateSuccess(data);
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this prioritization task? This action is irreversible.")) {
      return;
    }

    setDeleting(true);
    setError(null);

    try {
      const res = await fetch(`/api/tasks/${useCase.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete the requested task.");
      }

      onDeleteSuccess(useCase.id);
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" id="scorecard-modal-root">
      {/* Background Overlay blur */}
      <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs" onClick={onClose} />

      {/* Main Container Card */}
      <div className="bg-white border border-slate-100 rounded-2xl w-full max-w-2xl max-h-[90vh] shadow-2xl overflow-hidden relative z-10 flex flex-col">
        {/* Header toolbar */}
        <div className="bg-slate-900 px-6 py-4.5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-emerald-400" />
            <span className="text-xs font-mono tracking-widest uppercase text-slate-400">Triage Evaluation Panel</span>
          </div>
          <div className="flex items-center gap-2">
            {/* Metadata edit switch button */}
            <button
              onClick={() => setEditMetadata(!editMetadata)}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                editMetadata ? "bg-emerald-500 text-white" : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
              title="Edit text metadata tags"
            >
              <Edit3 className="w-4 h-4" />
              <span>{editMetadata ? "Viewing Specs" : "Modify Details"}</span>
            </button>

            <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Action / Error Banner */}
        {error && (
          <div className="bg-rose-50 border-b border-rose-100 px-6 py-3 text-rose-700 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Scrollable form interface */}
        <form onSubmit={handleApplyScorecard} className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Section 1: Core metadata display/edit fields */}
          <div className="bg-slate-50 border border-slate-200/60 p-4.5 rounded-xl space-y-3.5">
            {editMetadata ? (
              <div className="space-y-3" id="editable-meta-blocks">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Initiative Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full text-sm bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-hidden text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Business Department
                    </label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full text-sm bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-hidden text-slate-900"
                    >
                      {["IT", "HR", "Finance", "Marketing", "Sales", "Admin", "Other"].map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Proposed Tooling
                    </label>
                    <input
                      type="text"
                      value={targetTools}
                      onChange={(e) => setTargetTools(e.target.value)}
                      className="w-full text-sm bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-hidden text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Core Business Value statement
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full text-sm bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 h-20 focus:outline-hidden text-slate-900 resize-none"
                  />
                </div>
              </div>
            ) : (
              <div id="read-only-meta-blocks">
                <div className="flex items-center gap-2 text-[11px] font-mono mb-1 text-slate-400">
                  <span className="bg-slate-200 text-slate-700 px-2 py-0.5 rounded-sm font-semibold">
                    {department} Department
                  </span>
                  <span>Registered {new Date(useCase.createdAt).toLocaleDateString()}</span>
                </div>
                <h4 className="text-base font-bold text-slate-900 leading-tight">{title}</h4>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">{description}</p>
                {targetTools && (
                  <div className="mt-2 text-xs flex items-center gap-1.5 text-slate-500">
                    <span className="font-semibold text-slate-700">Target Tech-Stack:</span>
                    <code className="bg-slate-200/50 px-1.5 py-0.5 rounded text-slate-600 font-mono text-[10px]">
                      {targetTools}
                    </code>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Section 2: Subjective ratings checkboxes & Sliders */}
          <div className="space-y-4">
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">
              Operational Criteria Scoring
            </h5>

            {/* Criteria Row 1: REACH */}
            <div className="border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/50">
              <div className="md:max-w-xs">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800">1. Initiatives Reach</span>
                  <span className="text-[10px] font-mono text-slate-400">Subjective Volume</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  How many internal operational users or business transactions are affected?
                </p>
              </div>

              {/* Slider Radios */}
              <div className="flex gap-1.5" id="scores-reach">
                {[
                  { value: "Low", label: "Low", tip: "Individual Team / Team Specific (< 10 Users)" },
                  { value: "Medium", label: "Medium", tip: "Single Department / Office Hub (< 100 Users)" },
                  { value: "High", label: "High", tip: "Enterprise Broad / Customer Facing (Company Wide)" }
                ].map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    title={opt.tip}
                    onClick={() => setReach(opt.value as Rating)}
                    className={`px-3.5 py-2 rounded-lg border text-xs font-semibold select-none flex-1 md:flex-initial transition-all text-center min-w-20 ${
                      reach === opt.value
                        ? "bg-slate-900 border-slate-950 text-white shadow-sm"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Criteria Row 2: IMPACT */}
            <div className="border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/50">
              <div className="md:max-w-xs">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800">2. Operational Impact</span>
                  <span className="text-[10px] font-mono text-slate-400">Economic Valuation</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  What is the operational benefit, cost saving, or customer-value upside?
                </p>
              </div>

              {/* Slider Radios */}
              <div className="flex gap-1.5" id="scores-impact">
                {[
                  { value: "Low", label: "Low", tip: "Minor convenience / Small papercuts saver" },
                  { value: "Medium", label: "Medium", tip: "Sizable workflow speed boost or partial audit" },
                  { value: "High", label: "High", tip: "Unlocks strategic core leverage or double digit savings" }
                ].map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    title={opt.tip}
                    onClick={() => setImpact(opt.value as Rating)}
                    className={`px-3.5 py-2 rounded-lg border text-xs font-semibold select-none flex-1 md:flex-initial transition-all text-center min-w-20 ${
                      impact === opt.value
                        ? "bg-slate-900 border-slate-950 text-white shadow-sm"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Criteria Row 3: FEASIBILITY */}
            <div className="border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/50">
              <div className="md:max-w-xs">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800">3. Technical Feasibility</span>
                  <span className="text-[10px] font-mono text-slate-400">Execution Certainty</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  How easy is integration, data-privacy risk compliance, or out-of-the-box readiness?
                </p>
              </div>

              {/* Slider Radios */}
              <div className="flex gap-1.5" id="scores-feasibility">
                {[
                  { value: "Low", label: "Low", tip: "High integration friction, API locks, custom models" },
                  { value: "Medium", label: "Medium", tip: "Moderate data modeling or third party setup" },
                  { value: "High", label: "High", tip: "Standard pre-vetted Copilot / Quick off-the-shelf config" }
                ].map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    title={opt.tip}
                    onClick={() => setFeasibility(opt.value as Rating)}
                    className={`px-3.5 py-2 rounded-lg border text-xs font-semibold select-none flex-1 md:flex-initial transition-all text-center min-w-20 ${
                      feasibility === opt.value
                        ? "bg-slate-900 border-slate-950 text-white shadow-sm"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 3: Priority Recommendation Real-time Preview Panel */}
          <div className={`p-4.5 rounded-xl border transition-all duration-300 ${recStyle.bg} flex items-start gap-4`} id="realtime-preview-block">
            <div className="p-3 bg-white text-slate-900 rounded-xl border border-slate-250 shadow-sm shrink-0">
              <StatusIcon className="w-5.5 h-5.5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                  Live Matrix Outcome
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase font-mono ${recStyle.badge}`}>
                  Recommended decision: {previewRec}
                </span>
              </div>
              <h4 className="text-sm font-bold mt-1 text-slate-900">
                Action Category: {previewRec}
              </h4>
              <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                {recStyle.desc}
              </p>
            </div>
          </div>

          {/* Footer control panel buttons */}
          <div className="flex items-center justify-between pt-4.5 border-t border-slate-100 bg-white">
            <button
              type="button"
              disabled={deleting}
              onClick={handleDelete}
              className="py-2 px-3 border border-rose-200/60 hover:bg-rose-50 text-rose-700 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-500" />
              <span>{deleting ? "Deleting..." : "Remove Idea"}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="py-2 px-4 bg-white border border-slate-255 text-slate-700 hover:bg-slate-50 text-xs font-semibold rounded-lg transition-all text-center cursor-pointer"
              >
                Discard
              </button>
              <button
                type="submit"
                disabled={saving}
                className="py-2 px-4 bg-slate-900 border border-slate-950 text-white hover:bg-slate-800 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1 min-w-36 disabled:opacity-75 relative cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>{saving ? "Deploying..." : "Apply Evaluation"}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
