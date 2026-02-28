import React from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function EvolutionChart({ student }) {
    const data = [];
    
    if (student.academic_performance) {
        if (student.academic_performance.language_s1 || student.academic_performance.language_s2) {
            data.push({
                semestre: "Semestre 1",
                lenguaje: student.academic_performance.language_s1 || 0,
                matematicas: student.academic_performance.math_s1 || 0,
            });
            data.push({
                semestre: "Semestre 2",
                lenguaje: student.academic_performance.language_s2 || 0,
                matematicas: student.academic_performance.math_s2 || 0,
            });
        }
    }
    
    if (data.length === 0) {
        return (
            <div className="h-64 flex items-center justify-center text-slate-400">
                <p>Ingresa notas de ambos semestres para ver la evolución</p>
            </div>
        );
    }
    
    return (
        <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="semestre" tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis domain={[1, 7]} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip 
                    contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Line 
                    type="monotone" 
                    dataKey="lenguaje" 
                    name="Lenguaje" 
                    stroke="#f43f5e" 
                    strokeWidth={3}
                    dot={{ r: 6, fill: '#f43f5e' }}
                />
                <Line 
                    type="monotone" 
                    dataKey="matematicas" 
                    name="Matemáticas" 
                    stroke="#3b82f6" 
                    strokeWidth={3}
                    dot={{ r: 6, fill: '#3b82f6' }}
                />
            </LineChart>
        </ResponsiveContainer>
    );
}