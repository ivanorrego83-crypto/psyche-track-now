import React from "react";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle, AlertCircle, Lightbulb } from "lucide-react";
import { analyzeStudent } from "../analyzeStudent";

export default function AnalysisPanel({ student }) {
  const { alerts, recommendations } = analyzeStudent(student);

  if (alerts.length === 0 && recommendations.length === 0) {
    return (
      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6 text-center">
        <p className="text-sm text-slate-400">
          Completa los datos de Evalúa y rendimiento académico para ver el análisis automático
        </p>
      </div>
    );
  }

  const getIcon = (type) => {
    if (type === "critical") return <AlertCircle className="w-4 h-4 text-red-600" />;
    if (type === "warning") return <AlertTriangle className="w-4 h-4 text-amber-600" />;
    return <CheckCircle className="w-4 h-4 text-emerald-600" />;
  };

  const getBgColor = (type) => {
    if (type === "critical") return "bg-red-50 border-red-200";
    if (type === "warning") return "bg-amber-50 border-amber-200";
    return "bg-emerald-50 border-emerald-200";
  };

  return (
    <div className="space-y-4">
      {alerts.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-slate-800 mb-3">Análisis Automático</h3>
          {alerts.map((alert, i) => (
            <div
              key={i}
              className={`flex items-start gap-3 p-4 rounded-xl border ${getBgColor(alert.type)}`}
            >
              {getIcon(alert.type)}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800">{alert.message}</p>
                {alert.area && (
                  <Badge variant="secondary" className="mt-1 text-[10px]">
                    {alert.area}
                  </Badge>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {recommendations.length > 0 && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Lightbulb className="w-4 h-4 text-indigo-600" />
            <h4 className="text-sm font-semibold text-indigo-900">Recomendaciones</h4>
          </div>
          <ul className="space-y-1.5">
            {recommendations.map((rec, i) => (
              <li key={i} className="text-xs text-indigo-800 flex items-start gap-2">
                <span className="text-indigo-400 mt-0.5">•</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}