import React from "react";

const statusLabels = {
  pending: { label: "Pendiente", color: "bg-amber-400" },
  in_progress: { label: "En Curso", color: "bg-blue-500" },
  achieved: { label: "Logrado", color: "bg-emerald-500" },
};

export default function GlobalProgressBars({ plans, students }) {
  const studentPlans = {};
  
  (plans || []).forEach((plan) => {
    if (!studentPlans[plan.student_id]) {
      studentPlans[plan.student_id] = [];
    }
    studentPlans[plan.student_id].push(plan);
  });

  const studentMap = {};
  (students || []).forEach((s) => {
    studentMap[s.id] = s;
  });

  const entries = Object.entries(studentPlans).slice(0, 8);

  if (entries.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 p-6">
        <h3 className="text-sm font-semibold text-slate-800 mb-4">Progreso de Planes de Acción</h3>
        <p className="text-sm text-slate-400 text-center py-8">No hay planes de acción aún</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6">
      <h3 className="text-sm font-semibold text-slate-800 mb-1">Progreso de Planes de Acción</h3>
      <p className="text-xs text-slate-400 mb-5">Cumplimiento por estudiante</p>
      <div className="space-y-4">
        {entries.map(([studentId, sPlans]) => {
          const student = studentMap[studentId];
          const avgProgress = sPlans.reduce((acc, p) => acc + (p.progress || 0), 0) / sPlans.length;
          const name = student?.full_name || "Estudiante";

          return (
            <div key={studentId}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-medium text-slate-700 truncate max-w-[60%]">{name}</span>
                <span className="text-xs font-bold text-slate-800">{Math.round(avgProgress)}%</span>
              </div>
              <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all duration-700 ease-out"
                  style={{ width: `${Math.min(avgProgress, 100)}%` }}
                />
              </div>
              <div className="flex gap-2 mt-1">
                {Object.entries(statusLabels).map(([key, { label, color }]) => {
                  const count = sPlans.filter((p) => p.status === key).length;
                  if (count === 0) return null;
                  return (
                    <span key={key} className="flex items-center gap-1 text-[10px] text-slate-500">
                      <span className={`w-1.5 h-1.5 rounded-full ${color}`} />
                      {count} {label}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}