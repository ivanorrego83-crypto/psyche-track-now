import React from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function ComparisonChart({ student }) {
  const evalua = student.evalua_reading || {};
  const performance = student.academic_performance || {};

  // Normalizar percentiles (0-100) a escala de notas (1-7) para comparación visual
  const normalizePercentile = (pc) => {
    if (!pc && pc !== 0) return null;
    return 1 + (pc / 100) * 6; // Convierte PC a escala 1-7
  };

  const data = [
    {
      name: "Lenguaje S1",
      "Capacidad (Evalúa)": normalizePercentile(evalua.comprehension),
      "Desempeño (Nota)": performance.language_s1 || null,
    },
    {
      name: "Lenguaje S2",
      "Capacidad (Evalúa)": normalizePercentile(evalua.comprehension),
      "Desempeño (Nota)": performance.language_s2 || null,
    },
    {
      name: "Matemáticas S1",
      "Capacidad (Evalúa)": normalizePercentile(student.evalua_math?.calculation),
      "Desempeño (Nota)": performance.math_s1 || null,
    },
    {
      name: "Matemáticas S2",
      "Capacidad (Evalúa)": normalizePercentile(student.evalua_math?.calculation),
      "Desempeño (Nota)": performance.math_s2 || null,
    },
  ].filter(d => d["Capacidad (Evalúa)"] !== null || d["Desempeño (Nota)"] !== null);

  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-slate-400 text-sm">
        <p>Completa los datos de Evalúa y rendimiento para ver la comparación</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} />
        <YAxis domain={[0, 7]} tick={{ fontSize: 11, fill: "#64748b" }} />
        <Tooltip
          contentStyle={{
            backgroundColor: "white",
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            fontSize: "12px"
          }}
        />
        <Legend wrapperStyle={{ fontSize: "12px" }} />
        <Bar dataKey="Capacidad (Evalúa)" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
        <Bar dataKey="Desempeño (Nota)" fill="#10b981" radius={[8, 8, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}