import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function DifficultiesDistributionChart({ students }) {
    const difficultiesCount = {};

    students.forEach(student => {
        if (student.difficulties && Array.isArray(student.difficulties)) {
            student.difficulties.forEach(difficulty => {
                difficultiesCount[difficulty] = (difficultiesCount[difficulty] || 0) + 1;
            });
        }
    });

    const data = Object.entries(difficultiesCount)
        .map(([name, count]) => ({ name, cantidad: count }))
        .sort((a, b) => b.cantidad - a.cantidad)
        .slice(0, 10);

    return (
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
                <CardTitle>Top 10 Dificultades Identificadas</CardTitle>
                <p className="text-sm text-slate-500">Frecuencia de dificultades en estudiantes</p>
            </CardHeader>
            <CardContent>
                {data.length === 0 ? (
                    <div className="h-[300px] flex items-center justify-center text-slate-400">
                        No hay datos de dificultades
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={data} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis type="number" />
                            <YAxis dataKey="name" type="category" width={150} />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="cantidad" fill="#ef4444" name="Estudiantes" />
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </CardContent>
        </Card>
    );
}