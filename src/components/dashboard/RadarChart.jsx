import React from "react";
import { Radar, RadarChart as RechartsRadar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend } from "recharts";

export default function RadarChart({ students }) {
    if (!students || students.length === 0) {
        return (
            <div className="h-80 flex items-center justify-center text-slate-400">
                <p>No hay datos para visualizar</p>
            </div>
        );
    }

    const allDifficulties = new Set();
    const allStrengths = new Set();

    students.forEach(student => {
        (student.difficulties || []).forEach(d => allDifficulties.add(d));
        (student.strengths || []).forEach(s => allStrengths.add(s));
    });

    const allAreas = new Set([...allDifficulties, ...allStrengths]);

    const data = Array.from(allAreas).map(area => {
        let difficultyScore = 0;
        let strengthScore = 0;

        students.forEach(student => {
            if (student.difficulty_levels && student.difficulty_levels[area]) {
                difficultyScore += student.difficulty_levels[area];
            }
            if (student.strength_levels && student.strength_levels[area]) {
                strengthScore += student.strength_levels[area];
            }
        });

        return {
            area: area.length > 20 ? area.substring(0, 17) + '...' : area,
            Dificultades: Math.round(difficultyScore / students.length),
            Fortalezas: Math.round(strengthScore / students.length),
        };
    });

    if (data.length === 0) {
        return (
            <div className="h-80 flex items-center justify-center text-slate-400">
                <p>Agrega dificultades y fortalezas para ver el gráfico</p>
            </div>
        );
    }

    return (
        <ResponsiveContainer width="100%" height={400}>
            <RechartsRadar data={data}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="area" tick={{ fill: '#64748b', fontSize: 12 }} />
                <PolarRadiusAxis angle={90} domain={[0, 5]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Radar
                    name="Dificultades"
                    dataKey="Dificultades"
                    stroke="#f43f5e"
                    fill="#f43f5e"
                    fillOpacity={0.4}
                    strokeWidth={2}
                />
                <Radar
                    name="Fortalezas"
                    dataKey="Fortalezas"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.4}
                    strokeWidth={2}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
            </RechartsRadar>
        </ResponsiveContainer>
    );
}