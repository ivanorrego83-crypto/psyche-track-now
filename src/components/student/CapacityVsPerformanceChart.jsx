import React from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { getEvaluaConfig } from "./evaluaConfig";

export default function CapacityVsPerformanceChart({ student }) {
    const config = getEvaluaConfig(student.evalua_version);
    const data = [];

    // Lectura
    if (student.evalua_reading && config.reading.length > 0) {
        const vals = config.reading.map(f => student.evalua_reading[f.key] || 0);
        const avgReading = vals.reduce((a, b) => a + b, 0) / vals.length;
        const avgLanguage = (
            (student.academic_performance?.language_s1 || 0) +
            (student.academic_performance?.language_s2 || 0)
        ) / 2;
        data.push({
            area: "Lectura",
            capacidad: Math.round(avgReading),
            desempeño: Math.round((avgLanguage / 7) * 100),
        });
    }

    // Matemáticas
    if (student.evalua_math && config.math.length > 0) {
        const vals = config.math.map(f => student.evalua_math[f.key] || 0);
        const avgMath = vals.reduce((a, b) => a + b, 0) / vals.length;
        const avgMathGrade = (
            (student.academic_performance?.math_s1 || 0) +
            (student.academic_performance?.math_s2 || 0)
        ) / 2;
        data.push({
            area: "Matemáticas",
            capacidad: Math.round(avgMath),
            desempeño: Math.round((avgMathGrade / 7) * 100),
        });
    }

    // Escritura
    if (student.evalua_writing && config.writing.length > 0) {
        const vals = config.writing.map(f => student.evalua_writing[f.key] || 0);
        const avgWriting = vals.reduce((a, b) => a + b, 0) / vals.length;
        data.push({
            area: "Escritura",
            capacidad: Math.round(avgWriting),
            desempeño: 0,
        });
    }
    
    if (data.length === 0) {
        return (
            <div className="h-64 flex items-center justify-center text-slate-400">
                <p>Ingresa datos de Evalúa y rendimiento académico para ver la comparación</p>
            </div>
        );
    }
    
    return (
        <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="area" tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip 
                    contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                    formatter={(value) => `${Math.round(value)}%`}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Bar dataKey="capacidad" name="Capacidad (Evalúa PC)" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                <Bar dataKey="desempeño" name="Desempeño (Notas)" fill="#06b6d4" radius={[8, 8, 0, 0]} />
            </BarChart>
        </ResponsiveContainer>
    );
}