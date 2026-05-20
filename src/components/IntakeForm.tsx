import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Department, UseCase } from "../types";
import { Plus, X, Sparkles, AlertCircle } from "lucide-react";

interface IntakeFormProps {
  onAddSuccess: (newUseCase: UseCase) => void;
  token: string;
}

const DEPARTMENTS: Department[] = ["IT", "HR", "Finance", "Marketing", "Sales", "Admin", "Other"];

export default function IntakeForm({ onAddSuccess, token }: IntakeFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState<Department>("IT");
  const [description, setDescription] = useState("");
  const [targetTools, setTargetTools] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !department || !description.trim()) {
      setError("Please fill in all mandatory fields (Title, Department, and Description).");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: title.trim(),
          department,
          description: description.trim(),
          targetTools: targetTools.trim()
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to log the new priority task.");
      }

      onAddSuccess(data);
      
      // Clear inputs & close
      setTitle("");
      setDepartment("IT");
      setDescription("");
      setTargetTools("");
      setIsOpen(false);
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="intake-form-wrapper">
      {/* Drawer launcher button */}
      <button
        onClick={() => setIsOpen(true)}
        className="py-2.5 px-4 bg-slate-900 border border-slate-950 text-white hover:bg-slate-800 text-xs font-semibold rounded-lg shadow-sm hover:shadow-md transition-all flex items-center gap-1.5 active:scale-98 cursor-pointer"
        id="launch-intake-btn"
      >
        <Plus className="w-4 h-4 text-emerald-400" />
        <span>Submit New Opportunity</span>
      </button>

      {/* Overlay modal container */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Dark background overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs"
            />

            {/* Modal Body Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white border border-slate-100 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden relative z-10 flex flex-col"
              id="intake-form-card"
            >
              {/* Header banner */}
              <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4.5 h-4.5 text-emerald-400" />
                  <h3 className="text-sm font-bold tracking-tight uppercase tracking-wider font-sans">
                    Log Business AI Opportunity
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form body container */}
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {error && (
                  <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg text-rose-700 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Field 1: Title */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Initiative Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Sales Demonstration Transcription Engine"
                    className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-hidden focus:border-slate-400 focus:ring-1 focus:ring-slate-400"
                    maxLength={100}
                    required
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Provide a clear, literal name for the IT task item.</p>
                </div>

                {/* Field 2: Department selector */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Requesting Department <span className="text-rose-500">*</span>
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {DEPARTMENTS.map((dept) => (
                      <button
                        key={dept}
                        type="button"
                        onClick={() => setDepartment(dept)}
                        className={`py-1.5 text-center text-xs font-medium border rounded-md transition-all ${
                          department === dept
                            ? "bg-slate-900 border-slate-950 text-white"
                            : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {dept}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Field 3: Description */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Description & Value Statement <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe what manual process gets automated and the direct productivity/cost benefit for operational staff..."
                    className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 h-24 focus:outline-hidden focus:border-slate-400 focus:ring-1 focus:ring-slate-400 resize-none"
                    maxLength={600}
                    required
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">Maximum 600 characters limit.</p>
                </div>

                {/* Field 4: Proposed Tooling (Optional) */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-0.5">
                    Proposed Tooling <span className="text-slate-400 text-[10px] font-normal italic">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={targetTools}
                    onChange={(e) => setTargetTools(e.target.value)}
                    placeholder="e.g. Gong.io, Custom AWS Bedrock, OpenAI API"
                    className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-hidden focus:border-slate-400 focus:ring-1 focus:ring-slate-400"
                    maxLength={100}
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Specify off-the-shelf software or custom LLM frameworks.</p>
                </div>

                {/* Action button bar */}
                <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="py-2 px-4.5 bg-white border border-slate-250 text-slate-700 hover:bg-slate-50 text-xs font-semibold rounded-lg transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="py-2 px-5 bg-slate-900 border border-slate-950 text-white hover:bg-slate-800 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1 min-w-28 disabled:opacity-75 cursor-pointer"
                  >
                    {loading ? (
                      <span className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    ) : (
                      <span>Save Opportunity</span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
