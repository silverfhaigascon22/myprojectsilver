import { UseCase } from "../types";
import { Layers, CheckCircle2, TrendingUp, AlertTriangle, PieChart, Landmark } from "lucide-react";

interface DashboardStatsProps {
  useCases: UseCase[];
}

export default function DashboardStats({ useCases }: DashboardStatsProps) {
  const total = useCases.length;
  const evaluated = useCases.filter(u => u.status === "Evaluated").length;
  const pending = total - evaluated;

  const pursueCount = useCases.filter(u => u.status === "Evaluated" && u.recommendation === "PURSUE").length;
  const pilotCount = useCases.filter(u => u.status === "Evaluated" && u.recommendation === "PILOT").length;
  const refineCount = useCases.filter(u => u.status === "Evaluated" && u.recommendation === "REFINE").length;
  const parkCount = useCases.filter(u => u.status === "Evaluated" && u.recommendation === "PARK").length;

  // Compute departmental distribution counts
  const departments = ["IT", "HR", "Finance", "Marketing", "Sales", "Admin", "Other"];
  const deptStats = departments.map(dept => {
    const totalDept = useCases.filter(u => u.department === dept).length;
    const evaluatedDept = useCases.filter(u => u.department === dept && u.status === "Evaluated").length;
    return {
      name: dept,
      count: totalDept,
      evaluated: evaluatedDept,
      percentage: total > 0 ? Math.round((totalDept / total) * 100) : 0
    };
  }).sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-6" id="stats-panel-root">
      {/* 4 Multi-column Stats Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="kpi-grid">
        {/* Metric 1 */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl flex items-center gap-4">
          <div className="p-3 bg-slate-100 text-slate-800 rounded-xl">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-slate-400">Total Initiatives</p>
            <h3 className="text-2xl font-bold tracking-tight text-slate-900 mt-0.5">{total}</h3>
            <p className="text-[10px] text-slate-500 font-mono mt-0.5">{pending} Unevaluated</p>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-emerald-50/50 border border-emerald-100 p-5 rounded-xl flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-600 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-emerald-600/80">Pursue Greenlights</p>
            <h3 className="text-2xl font-bold tracking-tight text-emerald-800 mt-0.5">{pursueCount}</h3>
            <p className="text-[10px] text-emerald-600/80 font-mono mt-0.5">High NPV / Certainty</p>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-indigo-50/40 border border-indigo-100 p-5 rounded-xl flex items-center gap-4">
          <div className="p-3 bg-indigo-500/10 text-indigo-600 rounded-xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-indigo-600/80">Triage Complete</p>
            <h3 className="text-2xl font-bold tracking-tight text-indigo-800 mt-0.5">{evaluated}</h3>
            <p className="text-[10px] text-indigo-500 font-mono mt-0.5">
              {total > 0 ? Math.round((evaluated / total) * 100) : 0}% Evaluated
            </p>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-amber-50/30 border border-amber-100 p-5 rounded-xl flex items-center gap-4">
          <div className="p-3 bg-amber-500/10 text-amber-600 rounded-xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-amber-600/80">Pilot & Refine</p>
            <h3 className="text-2xl font-bold tracking-tight text-amber-800 mt-0.5">{pilotCount + refineCount}</h3>
            <p className="text-[10px] text-amber-600/90 font-mono mt-0.5">{parkCount} Parked Case drafts</p>
          </div>
        </div>
      </div>

      {/* Grid of details: Department distributions & Decisions Triage Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="stats-details-grid">
        {/* Left: Triage Distribution progress ratios */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 lg:col-span-4 flex flex-col justify-between">
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <PieChart className="w-4.5 h-4.5 text-slate-500" />
              <h4 className="text-sm font-semibold text-slate-800 font-sans">Triage Decisions Breakdown</h4>
            </div>
            <p className="text-xs text-slate-400">Deterministic scoring outcomes distribution</p>
          </div>

          <div className="space-y-3.5 flex-1 flex flex-col justify-center">
            {/* Pursue */}
            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <span className="text-emerald-700 font-sans flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                  Pursue
                </span>
                <span className="text-slate-600">{pursueCount} use cases</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${evaluated > 0 ? (pursueCount / evaluated) * 100 : 0}%` }}
                />
              </div>
            </div>

            {/* Pilot */}
            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <span className="text-indigo-700 font-sans flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block" />
                  Pilot
                </span>
                <span className="text-slate-600">{pilotCount} use cases</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${evaluated > 0 ? (pilotCount / evaluated) * 100 : 0}%` }}
                />
              </div>
            </div>

            {/* Refine */}
            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <span className="text-amber-700 font-sans flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                  Refine
                </span>
                <span className="text-slate-600">{refineCount} use cases</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="bg-amber-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${evaluated > 0 ? (refineCount / evaluated) * 100 : 0}%` }}
                />
              </div>
            </div>

            {/* Park */}
            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <span className="text-slate-600 font-sans flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block" />
                  Park
                </span>
                <span className="text-slate-500">{parkCount} use cases</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="bg-slate-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${evaluated > 0 ? (parkCount / evaluated) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Departmental Share Progress Panel */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 lg:col-span-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Landmark className="w-4.5 h-4.5 text-slate-500" />
              <h4 className="text-sm font-semibold text-slate-800 font-sans">Corporate Department Distribution</h4>
            </div>
            <p className="text-xs text-slate-400">Total counted AI initiatives logged per business division</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3.5 mt-4">
            {deptStats.map(stat => (
              <div key={stat.name} className="flex flex-col">
                <div className="flex justify-between items-center text-xs text-slate-700 mb-1">
                  <span className="font-semibold">{stat.name} Div.</span>
                  <span className="font-mono text-[11px] text-slate-500">
                    {stat.count} ideas ({stat.evaluated} scored)
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="bg-slate-800 h-full rounded-full"
                      style={{ width: `${stat.percentage}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-mono font-medium text-slate-500 min-w-8 text-right">
                    {stat.percentage}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
