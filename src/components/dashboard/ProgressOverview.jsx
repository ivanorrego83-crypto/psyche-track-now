import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

export default function ProgressOverview({ plans }) {
    const pending = plans.filter(p => p.status === 'pending').length;
    const inProgress = plans.filter(p => p.status === 'in_progress').length;
    const achieved = plans.filter(p => p.status === 'achieved').length;

    const data = [
        { name: 'Pendiente', value: pending, color: '#94a3b8' },
        { name: 'En Curso', value: inProgress, color: '#3b82f6' },
        { name: 'Logrado', value: achieved, color: '#10b981' },
    ].filter(item => item.value > 0);

    if (plans.length === 0) {
        return (
            <div className="h-64 flex items-center justify-center text-slate-400">
                <p>No hay planes registrados</p>
            </div>
        );
    }

    return (
        <div>
            <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={5}
                        dataKey="value"
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} />
                </PieChart>
            </ResponsiveContainer>

            <div className="grid grid-cols-3 gap-3 mt-4">
                <div className="text-center p-3 rounded-lg bg-slate-50">
                    <p className="text-2xl font-bold text-slate-700">{pending}</p>
                    <p className="text-xs text-slate-500 mt-1">Pendiente</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-blue-50">
                    <p className="text-2xl font-bold text-blue-600">{inProgress}</p>
                    <p className="text-xs text-blue-600 mt-1">En Curso</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-emerald-50">
                    <p className="text-2xl font-bold text-emerald-600">{achieved}</p>
                    <p className="text-xs text-emerald-600 mt-1">Logrado</p>
                </div>
            </div>
        </div>
    );
}