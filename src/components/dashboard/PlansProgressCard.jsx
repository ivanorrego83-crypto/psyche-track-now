import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { Target } from "lucide-react";

export default function PlansProgressCard({ plans }) {
  const pending = plans.filter(p => p.status === 'pending').length;
  const inProgress = plans.filter(p => p.status === 'in_progress').length;
  const achieved = plans.filter(p => p.status === 'achieved').length;
  const total = plans.length;

  const achievementPercentage = total > 0 ? Math.round((achieved / total) * 100) : 0;

  const data = [
    { name: 'Logrados', value: achieved, color: '#10b981' },
    { name: 'En Proceso', value: inProgress, color: '#f59e0b' },
    { name: 'Pendientes', value: pending, color: '#94a3b8' }
  ].filter(d => d.value > 0);

  if (total === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Target className="w-5 h-5 text-slate-400" />
            Avance de Planes de Acción
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center text-sm text-slate-400 py-8">
          No hay planes registrados
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Target className="w-5 h-5 text-indigo-600" />
          Avance de Planes de Acción
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center">
          <div className="relative w-full h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-3xl font-bold text-slate-800">{achievementPercentage}%</p>
              <p className="text-xs text-slate-500">Logrados</p>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-4 w-full mt-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-emerald-600">{achieved}</p>
              <p className="text-xs text-slate-500">Logrados</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-amber-600">{inProgress}</p>
              <p className="text-xs text-slate-500">En Proceso</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-400">{pending}</p>
              <p className="text-xs text-slate-500">Pendientes</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}