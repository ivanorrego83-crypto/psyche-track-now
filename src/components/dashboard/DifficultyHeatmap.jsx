import React from "react";

const DIFFICULTY_LABELS = {
  "Lectoescritura": "Lecto.",
  "Funciones Ejecutivas": "F. Ejec.",
  "Cálculo": "Cálc.",
  "Atención": "Atenc.",
  "Memoria": "Mem.",
  "Comprensión Lectora": "C. Lect.",
  "Expresión Oral": "Expr. O.",
  "Motricidad": "Motr.",
  "Regulación Emocional": "Reg. Em.",
  "Habilidades Sociales": "H. Soc.",
};

export default function DifficultyHeatmap({ students }) {
  const areaCounts = {};
  
  (students || []).forEach((s) => {
    (s.difficulties || []).forEach((d) => {
      areaCounts[d] = (areaCounts[d] || 0) + 1;
    });
  });

  const entries = Object.entries(areaCounts).sort(([, a], [, b]) => b - a);
  const maxCount = Math.max(...Object.values(areaCounts), 1);

  if (entries.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 p-6">
        <h3 className="text-sm font-semibold text-slate-800 mb-4">Mapa de Calor — Áreas Recurrentes</h3>
        <p className="text-sm text-slate-400 text-center py-8">No hay datos de dificultades aún</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6">
      <h3 className="text-sm font-semibold text-slate-800 mb-1">Mapa de Calor — Áreas Recurrentes</h3>
      <p className="text-xs text-slate-400 mb-5">Frecuencia de dificultades en todo el grupo</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
        {entries.map(([area, count]) => {
          const intensity = count / maxCount;
          const bg = intensity > 0.75
            ? "bg-red-500"
            : intensity > 0.5
            ? "bg-orange-400"
            : intensity > 0.25
            ? "bg-amber-300"
            : "bg-yellow-200";
          const text = intensity > 0.5 ? "text-white" : "text-slate-700";
          return (
            <div
              key={area}
              className={`${bg} ${text} rounded-xl p-3 text-center transition-transform hover:scale-105`}
            >
              <p className="text-[11px] font-semibold truncate">{DIFFICULTY_LABELS[area] || area}</p>
              <p className="text-lg font-bold mt-1">{count}</p>
              <p className="text-[10px] opacity-80">estudiantes</p>
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-center gap-2 mt-4">
        <span className="text-[10px] text-slate-400">Menor</span>
        <div className="flex gap-0.5">
          {["bg-yellow-200", "bg-amber-300", "bg-orange-400", "bg-red-500"].map((c) => (
            <div key={c} className={`w-6 h-2 rounded-full ${c}`} />
          ))}
        </div>
        <span className="text-[10px] text-slate-400">Mayor</span>
      </div>
    </div>
  );
}