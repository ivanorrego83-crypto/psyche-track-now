import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Target, ChevronDown, ChevronUp, Calendar, Pencil, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

const statusConfig = {
  pending: { label: "Pendiente", color: "bg-amber-100 text-amber-700", dot: "bg-amber-400" },
  in_progress: { label: "En Curso", color: "bg-blue-100 text-blue-700", dot: "bg-blue-500" },
  achieved: { label: "Logrado", color: "bg-emerald-100 text-emerald-700", dot: "bg-emerald-500" },
};

export default function ActionPlanCard({ plan, onUpdate, onDelete, onEdit }) {
  const [expanded, setExpanded] = useState(false);
  const [progress, setProgress] = useState(plan.progress || 0);
  const [saving, setSaving] = useState(false);
  const config = statusConfig[plan.status || "pending"];

  const handleProgressChange = async (val) => {
    const newProgress = val[0];
    setProgress(newProgress);
  };

  const handleProgressCommit = async () => {
    setSaving(true);
    let newStatus = plan.status;
    if (progress >= 100) newStatus = "achieved";
    else if (progress > 0 && plan.status === "pending") newStatus = "in_progress";

    await base44.entities.ActionPlan.update(plan.id, {
      progress,
      status: newStatus,
    });
    setSaving(false);
    onUpdate?.();
  };

  const handleStatusToggle = async () => {
    const order = ["pending", "in_progress", "achieved"];
    const idx = order.indexOf(plan.status || "pending");
    const next = order[(idx + 1) % order.length];
    const newProgress = next === "achieved" ? 100 : next === "in_progress" ? Math.max(progress, 10) : 0;
    setProgress(newProgress);
    await base44.entities.ActionPlan.update(plan.id, { status: next, progress: newProgress });
    onUpdate?.();
  };

  const handleDelete = async () => {
    await base44.entities.ActionPlan.delete(plan.id);
    onDelete?.();
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-md transition-all duration-300">
      <div className="p-4 flex items-start gap-3">
        <button
          onClick={handleStatusToggle}
          className={`w-8 h-8 rounded-lg ${config.color} flex items-center justify-center flex-shrink-0 mt-0.5 hover:opacity-80 transition-opacity`}
          title="Cambiar estado"
        >
          <div className={`w-2.5 h-2.5 rounded-full ${config.dot}`} />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-slate-800">{plan.title}</p>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <Badge className={`${config.color} text-[10px] border-0`}>{config.label}</Badge>
                <Badge variant="secondary" className="text-[10px] bg-slate-100 text-slate-500 border-0">
                  <Target className="w-2.5 h-2.5 mr-1" />
                  {plan.target_area}
                </Badge>
                {plan.due_date && (
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Calendar className="w-2.5 h-2.5" />
                    {format(new Date(plan.due_date), "d MMM yyyy", { locale: es })}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <Button variant="ghost" size="icon" className="w-7 h-7" onClick={() => onEdit?.(plan)}>
                <Pencil className="w-3.5 h-3.5 text-slate-400" />
              </Button>
              <Button variant="ghost" size="icon" className="w-7 h-7" onClick={handleDelete}>
                <Trash2 className="w-3.5 h-3.5 text-red-400" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="w-7 h-7"
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? (
                  <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                )}
              </Button>
            </div>
          </div>

          <div className="mt-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] text-slate-500 font-medium">Progreso</span>
              <span className="text-xs font-bold text-slate-700">{progress}%</span>
            </div>
            <Slider
              value={[progress]}
              max={100}
              step={5}
              onValueChange={handleProgressChange}
              onValueCommit={handleProgressCommit}
              className="mt-1"
            />
          </div>
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-4 pt-1 border-t border-slate-50">
          {plan.description && (
            <div className="mb-3">
              <p className="text-[11px] text-slate-500 font-medium mb-1">Descripción</p>
              <p className="text-sm text-slate-600 leading-relaxed">{plan.description}</p>
            </div>
          )}
          {plan.strategies && (
            <div>
              <p className="text-[11px] text-slate-500 font-medium mb-1">Estrategias de Intervención</p>
              <p className="text-sm text-slate-600 leading-relaxed">{plan.strategies}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}