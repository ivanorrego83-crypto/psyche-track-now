import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function StrengthsDistributionChart({ students }) {
    const strengthsCount = {};

    students.forEach(student => {
        if (student.strengths && Array.isArray(student.strengths)) {
            student.strengths.forEach(strength => {
                strengthsCount[strength] = (strengthsCount[strength] || 0) + 1;
            });
        }
    });

    const data = Object.entries(strengthsCount)
        .map(([name, count]) => ({ name, cantidad: count }))
        .sort((a, b) => b.cantidad - a.cantidad)
        .slice(0, 10);

    return (
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
                <CardTitle>Top 10 Fortalezas Identificadas</CardTitle>
                <p className="text-sm text-slate-500">Frecuencia de fortalezas en estudiantes</p>
            </CardHeader>
            <CardContent>
                {data.length === 0 ? (
                    <div className="h-[300px] flex items-center justify-center text-slate-400">
                        No hay datos de fortalezas
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={data} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis type="number" />
                            <YAxis dataKey="name" type="category" width={150} />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="cantidad" fill="#10b981" name="Estudiantes" />
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </CardContent>
        </Card>
    );
}