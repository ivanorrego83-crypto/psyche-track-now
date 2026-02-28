import React, { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, TrendingUp, Target } from "lucide-react";
import { getEvaluaConfig } from "./evaluaConfig";

export default function GapDetector({ student }) {
    const analysis = useMemo(() => {
        const gaps = [];
        const config = getEvaluaConfig(student.evalua_version);
        
        // Analizar Lectura
        if (student.evalua_reading && config.reading.length > 0) {
            const vals = config.reading.map(f => student.evalua_reading[f.key] || 0);
            const avgReading = vals.reduce((a, b) => a + b, 0) / vals.length;
            
            const avgLanguageGrade = (
                (student.academic_performance?.language_s1 || 0) +
                (student.academic_performance?.language_s2 || 0)
            ) / 2;
            
            // Capacidad baja + Desempeño bajo
            if (avgReading < 25 && avgLanguageGrade < 5.0) {
                gaps.push({
                    type: "deficit_integral",
                    area: "Lectoescritura",
                    severity: "high",
                    description: "Capacidad cognitiva baja en lectura Y bajo rendimiento académico en Lenguaje. Requiere intervención intensiva.",
                    recommendation: "Programa de reforzamiento en comprensión lectora con apoyo individualizado"
                });
            }
            // Capacidad alta + Desempeño bajo (fortaleza no aprovechada)
            else if (avgReading >= 50 && avgLanguageGrade < 5.0) {
                gaps.push({
                    type: "fortaleza_desaprovechada",
                    area: "Lenguaje",
                    severity: "medium",
                    description: "Buena capacidad lectora (PC " + Math.round(avgReading) + ") pero bajo rendimiento académico. Factores externos o motivacionales.",
                    recommendation: "Investigar factores emocionales, familiares o metodológicos. La capacidad está presente."
                });
            }
        }
        
        // Analizar Matemáticas
        if (student.evalua_math && config.math.length > 0) {
            const vals = config.math.map(f => student.evalua_math[f.key] || 0);
            const avgMath = vals.reduce((a, b) => a + b, 0) / vals.length;
            
            const avgMathGrade = (
                (student.academic_performance?.math_s1 || 0) +
                (student.academic_performance?.math_s2 || 0)
            ) / 2;
            
            // Capacidad baja + Desempeño bajo
            if (avgMath < 25 && avgMathGrade < 5.0) {
                gaps.push({
                    type: "deficit_integral",
                    area: "Matemáticas",
                    severity: "high",
                    description: "Capacidad matemática baja Y bajo rendimiento. Requiere intervención estructurada.",
                    recommendation: "Plan de nivelación en operaciones básicas y resolución de problemas"
                });
            }
            // Capacidad alta + Desempeño bajo
            else if (avgMath >= 50 && avgMathGrade < 5.0) {
                gaps.push({
                    type: "fortaleza_desaprovechada",
                    area: "Matemáticas",
                    severity: "medium",
                    description: "Buena capacidad matemática (PC " + Math.round(avgMath) + ") pero bajo rendimiento. El problema no es de capacidad.",
                    recommendation: "Revisar metodología de enseñanza, ansiedad matemática o factores motivacionales"
                });
            }
            // Razonamiento alto + Desempeño bajo en matemáticas
            if (student.evalua_cognitive?.reasoning >= 50 && avgMathGrade < 5.0) {
                gaps.push({
                    type: "fortaleza_desaprovechada",
                    area: "Razonamiento Lógico",
                    severity: "medium",
                    description: "Alto razonamiento analógico pero bajo desempeño en matemáticas. Usar su capacidad de razonamiento como palanca.",
                    recommendation: "Enseñanza basada en problemas lógicos y aplicaciones prácticas"
                });
            }
        }
        
        // Analizar Atención
        if (student.evalua_cognitive?.attention < 25) {
            gaps.push({
                type: "factor_transversal",
                area: "Atención-Concentración",
                severity: "high",
                description: "Baja atención-concentración (PC " + student.evalua_cognitive.attention + "). Factor que afecta todas las áreas.",
                recommendation: "Estrategias de autorregulación, pausas activas, entorno estructurado"
            });
        }
        
        return gaps;
    }, [student]);

    if (analysis.length === 0) {
        return (
            <Card className="bg-green-50 border-green-200">
                <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                        <TrendingUp className="w-6 h-6 text-green-600" />
                        <div>
                            <p className="font-semibold text-green-900">No se detectaron brechas significativas</p>
                            <p className="text-sm text-green-700">Capacidad y desempeño están alineados</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="shadow-lg border-0 bg-gradient-to-br from-orange-50 to-red-50">
            <CardHeader>
                <div className="flex items-center gap-3">
                    <AlertTriangle className="w-6 h-6 text-orange-600" />
                    <div>
                        <CardTitle className="text-xl">Detección Automática de Brechas</CardTitle>
                        <p className="text-sm text-slate-600">Análisis Capacidad vs. Desempeño</p>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {analysis.map((gap, idx) => (
                    <div 
                        key={idx} 
                        className={`p-4 rounded-lg border-2 ${
                            gap.severity === 'high' 
                                ? 'bg-red-50 border-red-300' 
                                : 'bg-yellow-50 border-yellow-300'
                        }`}
                    >
                        <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <Target className="w-5 h-5" />
                                <h4 className="font-bold text-slate-900">{gap.area}</h4>
                            </div>
                            <Badge 
                                className={
                                    gap.severity === 'high' 
                                        ? 'bg-red-600 text-white' 
                                        : 'bg-yellow-600 text-white'
                                }
                            >
                                {gap.type === 'deficit_integral' ? '🔴 Déficit Integral' : 
                                 gap.type === 'fortaleza_desaprovechada' ? '🟡 Fortaleza Desaprovechada' : 
                                 '⚠️ Factor Transversal'}
                            </Badge>
                        </div>
                        <p className="text-sm text-slate-700 mb-3">{gap.description}</p>
                        <div className="bg-white/60 p-3 rounded border border-slate-200">
                            <p className="text-xs font-semibold text-slate-600 mb-1">💡 Recomendación:</p>
                            <p className="text-sm text-slate-700">{gap.recommendation}</p>
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}