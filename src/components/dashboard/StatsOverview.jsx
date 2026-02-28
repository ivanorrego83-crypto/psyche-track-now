import React from "react";
import { Users, Target, Trophy, AlertTriangle } from "lucide-react";

const stats = [
  { key: "students", label: "Estudiantes Activos", icon: Users, color: "from-violet-500 to-indigo-600", shadow: "shadow-violet-500/20" },
  { key: "plans", label: "Planes de Acción", icon: Target, color: "from-blue-500 to-cyan-600", shadow: "shadow-blue-500/20" },
  { key: "achievements", label: "Logros Registrados", icon: Trophy, color: "from-emerald-500 to-green-600", shadow: "shadow-emerald-500/20" },
  { key: "pending", label: "Objetivos Pendientes", icon: AlertTriangle, color: "from-amber-500 to-orange-600", shadow: "shadow-amber-500/20" },
];

export default function StatsOverview({ students, plans, achievements }) {
  const values = {
    students: students?.length || 0,
    plans: plans?.length || 0,
    achievements: achievements?.length || 0,
    pending: plans?.filter(p => p.status === "pending")?.length || 0,
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <div
          key={stat.key}
          className="relative overflow-hidden bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-lg transition-all duration-300 group"
        >
          <div className={`absolute -top-4 -right-4 w-20 h-20 bg-gradient-to-br ${stat.color} rounded-full opacity-[0.08] group-hover:opacity-[0.12] transition-opacity`} />
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} ${stat.shadow} shadow-lg flex items-center justify-center mb-3`}>
            <stat.icon className="w-5 h-5 text-white" />
          </div>
          <p className="text-2xl font-bold text-slate-800">{values[stat.key]}</p>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}