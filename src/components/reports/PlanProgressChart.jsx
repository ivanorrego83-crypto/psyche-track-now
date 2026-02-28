import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

const COLORS = {
    pending: '#94a3b8',
    in_progress: '#3b82f6',
    achieved: '#10b981',
};

const STATUS_LABELS = {
    pending: 'Pendiente',
    in_progress: 'En Progreso',
    achieved: 'Logrado',
};

export default function PlanProgressChart({ plans }) {
    const data = Object.entries(
        plans.reduce((acc, plan) => {
            acc[plan.status] = (acc[plan.status] || 0) + 1;
            return acc;
        }, {})
    ).map(([status, count]) => ({
        name: STATUS_LABELS[status] || status,
        value: count,
        status,
    }));

    return (
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
                <CardTitle>Estado de Planes de Acción</CardTitle>
                <p className="text-sm text-slate-500">Distribución por estado</p>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="value"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[entry.status]} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}