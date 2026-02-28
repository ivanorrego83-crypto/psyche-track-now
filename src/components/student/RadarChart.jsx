import React from "react";
import {
  Radar,
  RadarChart as RechartsRadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
} from "recharts";

export default function RadarChart({ student }) {
  const allAreas = new Set([
    ...(student.difficulties || []),
    ...(student.strengths || []),
  ]);

  if (allAreas.size === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 p-6 text-center">
        <p className="text-sm text-slate-400 py-8">Agrega dificultades y fortalezas para ver el gráfico radar</p>
      </div>
    );
  }

  const data = Array.from(allAreas).map((area) => ({
    area: area.length > 12 ? area.substring(0, 12) + "…" : area,
    fullArea: area,
    Dificultad: student.difficulty_levels?.[area] || (student.difficulties?.includes(area) ? 3 : 0),
    Fortaleza: student.strength_levels?.[area] || (student.strengths?.includes(area) ? 3 : 0),
  }));

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6">
      <h3 className="text-sm font-semibold text-slate-800 mb-1">Perfil Radar</h3>
      <p className="text-xs text-slate-400 mb-4">Fortalezas (verde) abrazan a las Dificultades (rojo)</p>
      <ResponsiveContainer width="100%" height={320}>
        <RechartsRadarChart data={data} cx="50%" cy="50%" outerRadius="70%">
          <PolarGrid stroke="#e2e8f0" />
          <PolarAngleAxis
            dataKey="area"
            tick={{ fontSize: 10, fill: "#64748b" }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 5]}
            tick={{ fontSize: 9, fill: "#94a3b8" }}
            tickCount={6}
          />
          <Radar
            name="Fortaleza"
            dataKey="Fortaleza"
            stroke="#10b981"
            fill="#10b981"
            fillOpacity={0.2}
            strokeWidth={2}
          />
          <Radar
            name="Dificultad"
            dataKey="Dificultad"
            stroke="#ef4444"
            fill="#ef4444"
            fillOpacity={0.15}
            strokeWidth={2}
          />
          <Legend
            wrapperStyle={{ fontSize: 11 }}
          />
        </RechartsRadarChart>
      </ResponsiveContainer>
    </div>
  );
}