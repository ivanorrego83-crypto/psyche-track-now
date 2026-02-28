import React from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function EvaluaHistoryChart({ results }) {
    const sortedResults = [...results].sort((a, b) => 
        new Date(a.application_date) - new Date(b.application_date)
    );

    const data = sortedResults.map(result => {
        const cognitiveAvg = result.cognitive_results 
            ? (result.cognitive_results.attention + result.cognitive_results.reasoning + result.cognitive_results.perceptual_org) / 3
            : null;

        const readingAvg = result.reading_results
            ? (result.reading_results.comprehension + result.reading_results.accuracy + result.reading_results.speed) / 3
            : null;

        const writingAvg = result.writing_results
            ? Object.values(result.writing_results).reduce((a, b) => a + b, 0) / Object.values(result.writing_results).length
            : null;

        const mathAvg = result.math_results
            ? (result.math_results.calculation + result.math_results.problem_solving) / 2
            : null;

        return {
            date: format(new Date(result.application_date), "MMM yyyy", { locale: es }),
            version: result.evalua_version,
            Cognitivo: cognitiveAvg ? Math.round(cognitiveAvg) : null,
            Lectura: readingAvg ? Math.round(readingAvg) : null,
            Escritura: writingAvg ? Math.round(writingAvg) : null,
            Matemáticas: mathAvg ? Math.round(mathAvg) : null,
        };
    });

    if (data.length === 0) {
        return (
            <div className="h-80 flex items-center justify-center text-slate-400">
                No hay evaluaciones previas para mostrar
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
                {sortedResults.map((result, idx) => (
                    <div key={idx} className="text-xs bg-slate-50 px-3 py-1 rounded-full">
                        {result.evalua_version} - {format(new Date(result.application_date), "MMM yyyy", { locale: es })}
                    </div>
                ))}
            </div>

            <ResponsiveContainer width="100%" height={400}>
                <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[0, 100]} label={{ value: 'Percentil', angle: -90, position: 'insideLeft' }} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="Cognitivo" stroke="#8b5cf6" strokeWidth={2} />
                    <Line type="monotone" dataKey="Lectura" stroke="#3b82f6" strokeWidth={2} />
                    <Line type="monotone" dataKey="Escritura" stroke="#10b981" strokeWidth={2} />
                    <Line type="monotone" dataKey="Matemáticas" stroke="#f59e0b" strokeWidth={2} />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}