import React from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Trophy, Star, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const impactColors = {
  minor: "bg-blue-100 text-blue-700",
  moderate: "bg-violet-100 text-violet-700",
  significant: "bg-emerald-100 text-emerald-700",
};
const impactLabels = {
  minor: "Menor",
  moderate: "Moderado",
  significant: "Significativo",
};
const categoryLabels = {
  socioemocional: "Socioemocional",
  academico: "Académico",
  conductual: "Conductual",
  cognitivo: "Cognitivo",
  comunicativo: "Comunicativo",
  otro: "Otro",
};

export default function AchievementTimeline({ achievements }) {
  if (!achievements || achievements.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center mx-auto mb-3">
          <Trophy className="w-6 h-6 text-amber-400" />
        </div>
        <p className="text-sm text-slate-400">Aún no hay logros registrados</p>
        <p className="text-xs text-slate-300 mt-1">Usa el botón "Logro Detectado" para agregar el primer éxito</p>
      </div>
    );
  }

  const sorted = [...achievements].sort(
    (a, b) => new Date(b.created_date) - new Date(a.created_date)
  );

  return (
    <div className="relative">
      <div className="absolute left-5 top-0 bottom-0 w-px bg-gradient-to-b from-violet-200 via-emerald-200 to-transparent" />
      <div className="space-y-6">
        {sorted.map((a, i) => (
          <div key={a.id} className="relative flex gap-4 pl-2">
            <div className="relative z-10 w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-amber-400/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              {i === 0 ? (
                <Sparkles className="w-3.5 h-3.5 text-white" />
              ) : (
                <Star className="w-3 h-3 text-white" />
              )}
            </div>
            <div className="flex-1 bg-white rounded-xl border border-slate-100 p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm text-slate-700 font-medium leading-relaxed">{a.description}</p>
                <Badge className={`${impactColors[a.impact_level || "moderate"]} text-[10px] border-0 flex-shrink-0`}>
                  {impactLabels[a.impact_level || "moderate"]}
                </Badge>
              </div>
              <div className="flex items-center gap-3 mt-2">
                {a.category && (
                  <span className="text-[11px] text-slate-500 bg-slate-50 px-2 py-0.5 rounded-md">
                    {categoryLabels[a.category] || a.category}
                  </span>
                )}
                {a.related_strength && (
                  <span className="text-[11px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                    ✦ {a.related_strength}
                  </span>
                )}
                <span className="text-[10px] text-slate-400 ml-auto">
                  {format(new Date(a.created_date), "d MMM yyyy", { locale: es })}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}