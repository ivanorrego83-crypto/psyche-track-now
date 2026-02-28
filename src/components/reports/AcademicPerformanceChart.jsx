import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function AcademicPerformanceChart({ students }) {
    const data = students.reduce((acc, student) => {
        if (!student.academic_performance) return acc;

        const { language_s1, language_s2, math_s1, math_s2 } = student.academic_performance;
        const scores = [language_s1, language_s2, math_s1, math_s2].filter(s => s != null);
        
        if (scores.length === 0) return acc;

        const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
        const range = avg < 4 ? 'Bajo (<4.0)' : avg < 5 ? 'Medio (4.0-5.0)' : avg < 6 ? 'Bueno (5.0-6.0)' : 'Excelente (>6.0)';

        const existing = acc.find(item => item.range === range);
        if (existing) {
            existing.cantidad++;
        } else {
            acc.push({ range, cantidad: 1 });
        }
        return acc;
    }, []);

    const sortedData = data.sort((a, b) => {
        const order = ['Bajo (<4.0)', 'Medio (4.0-5.0)', 'Bueno (5.0-6.0)', 'Excelente (>6.0)'];
        return order.indexOf(a.range) - order.indexOf(b.range);
    });

    return (
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
                <CardTitle>Distribución de Rendimiento Académico</CardTitle>
                <p className="text-sm text-slate-500">Cantidad de estudiantes por rango de promedio</p>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={sortedData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="range" angle={-15} textAnchor="end" height={80} />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="cantidad" fill="#6366f1" name="Estudiantes" />
                    </BarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}