import React from "react";
import { getStudentTrafficLight } from "../analyzeStudent";

export default function TrafficLightIndicator({ student }) {
  const light = getStudentTrafficLight(student);

  const config = {
    red: {
      bg: "bg-red-100",
      border: "border-red-300",
      dot: "bg-red-500",
      text: "text-red-700",
      label: "Prioridad Alta"
    },
    yellow: {
      bg: "bg-amber-100",
      border: "border-amber-300",
      dot: "bg-amber-500",
      text: "text-amber-700",
      label: "Seguimiento"
    },
    green: {
      bg: "bg-emerald-100",
      border: "border-emerald-300",
      dot: "bg-emerald-500",
      text: "text-emerald-700",
      label: "Progreso Adecuado"
    }
  };

  const currentConfig = config[light];

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border ${currentConfig.bg} ${currentConfig.border}`}>
      <div className={`w-2.5 h-2.5 rounded-full ${currentConfig.dot} animate-pulse`} />
      <span className={`text-xs font-medium ${currentConfig.text}`}>
        {currentConfig.label}
      </span>
    </div>
  );
}