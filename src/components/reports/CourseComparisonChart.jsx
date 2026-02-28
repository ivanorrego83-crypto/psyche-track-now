import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function CourseComparisonChart({ students }) {
    const courseData = {};

    students.forEach(student => {
        if (!student.course || !student.academic_performance) return;

        if (!courseData[student.course]) {
            courseData[student.course] = {
                course: student.course,
                totalStudents: 0,
                totalLanguage: 0,
                totalMath: 0,
                countLanguage: 0,
                countMath: 0,
            };
        }

        const data = courseData[student.course];
        data.totalStudents++;

        const { language_s1, language_s2, math_s1, math_s2 } = student.academic_performance;
        
        const languageScores = [language_s1, language_s2].filter(s => s != null);
        if (languageScores.length > 0) {
            data.totalLanguage += languageScores.reduce((a, b) => a + b, 0);
            data.countLanguage += languageScores.length;
        }

        const mathScores = [math_s1, math_s2].filter(s => s != null);
        if (mathScores.length > 0) {
            data.totalMath += mathScores.reduce((a, b) => a + b, 0);
            data.countMath += mathScores.length;
        }
    });

    const data = Object.values(courseData)
        .map(item => ({
            curso: item.course,
            Lenguaje: item.countLanguage > 0 ? (item.totalLanguage / item.countLanguage).toFixed(1) : 0,
            Matemáticas: item.countMath > 0 ? (item.totalMath / item.countMath).toFixed(1) : 0,
        }))
        .sort((a, b) => a.curso.localeCompare(b.curso));

    return (
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
                <CardTitle>Comparación de Rendimiento por Curso</CardTitle>
                <p className="text-sm text-slate-500">Promedio de Lenguaje y Matemáticas por curso</p>
            </CardHeader>
            <CardContent>
                {data.length === 0 ? (
                    <div className="h-[300px] flex items-center justify-center text-slate-400">
                        No hay datos académicos por curso
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="curso" />
                            <YAxis domain={[0, 7]} />
                            <Tooltip />
                            <Legend />
                            <Line type="monotone" dataKey="Lenguaje" stroke="#8b5cf6" strokeWidth={2} />
                            <Line type="monotone" dataKey="Matemáticas" stroke="#3b82f6" strokeWidth={2} />
                        </LineChart>
                    </ResponsiveContainer>
                )}
            </CardContent>
        </Card>
    );
}