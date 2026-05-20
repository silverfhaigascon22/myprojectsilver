import { UseCase } from "../types";

export function exportToCsv(useCases: UseCase[]) {
  const headers = ["ID", "Department", "Title", "Description", "Proposed Tooling", "Status", "Reach Score", "Impact Score", "Feasibility Score", "Triage Recommendation", "Created At"];
  
  const rows = useCases.map(uc => {
    const reach = uc.scores?.reach || "N/A";
    const impact = uc.scores?.impact || "N/A";
    const feasibility = uc.scores?.feasibility || "N/A";
    const recommendation = uc.recommendation || "Unevaluated";
    
    return [
      uc.id,
      uc.department,
      `"${(uc.title || "").replace(/"/g, '""')}"`,
      `"${(uc.description || "").replace(/"/g, '""')}"`,
      `"${(uc.targetTools || "").replace(/"/g, '""')}"`,
      uc.status,
      reach,
      impact,
      feasibility,
      recommendation,
      uc.createdAt
    ];
  });

  const csvContent = [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
  
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `ai_opportunity_prioritization_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
