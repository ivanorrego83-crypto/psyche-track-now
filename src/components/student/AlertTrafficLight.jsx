import React, { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, AlertTriangle, CheckCircle } from "lucide-react";
import { getEvaluaConfig } from "../student/evaluaConfig";

export default function AlertTrafficLight({ student }) {
    const alerts = useMemo(() => {
        const result = [];
        const config = getEvaluaConfig(student.evalua_version);
        
        // Analizar Lectura/Lenguaje
        if (student.evalua_reading && student.academic_performance && config.reading.length > 0) {
            const vals = config.reading.map(f => student.evalua_reading[f.key] || 0);
            const avgReading = vals.reduce((a, b) => a + b, 0) / vals.length;
            
            const avgLanguage = (
                (student.academic_performance.language_s1 || 0) +
                (student.academic_performance.language_s2 || 0)
            ) / 2;
            
            if (avgReading < 25 && avgLanguage < 5.0) {
                result.push({ area: "Lenguaje", level: "red", icon: AlertCircle });
            } else if (avgReading >= 25 && avgReading < 50 && avgLanguage < 5.0) {
                result.push({ area: "Lenguaje", level: "yellow", icon: AlertTriangle });
            } else if (avgReading >= 50 && avgLanguage >= 5.0) {
                result.push({ area: "Lenguaje", level: "green", icon: CheckCircle });
            } else if (avgReading >= 50 && avgLanguage < 5.0) {
                result.push({ area: "Lenguaje", level: "yellow", icon: AlertTriangle });
            }
        }
        
        // Analizar Matemáticas
        if (student.evalua_math && student.academic_performance && config.math.length > 0) {
            const vals = config.math.map(f => student.evalua_math[f.key] || 0);
            const avgMath = vals.reduce((a, b) => a + b, 0) / vals.length;
            
            const avgMathGrade = (
                (student.academic_performance.math_s1 || 0) +
                (student.academic_performance.math_s2 || 0)
            ) / 2;
            
            if (avgMath < 25 && avgMathGrade < 5.0) {
                result.push({ area: "Matemáticas", level: "red", icon: AlertCircle });
            } else if (avgMath >= 25 && avgMath < 50 && avgMathGrade < 5.0) {
                result.push({ area: "Matemáticas", level: "yellow", icon: AlertTriangle });
            } else if (avgMath >= 50 && avgMathGrade >= 5.0) {
                result.push({ area: "Matemáticas", level: "green", icon: CheckCircle });
            } else if (avgMath >= 50 && avgMathGrade < 5.0) {
                result.push({ area: "Matemáticas", level: "yellow", icon: AlertTriangle });
            }
        }
        
        return result;
    }, [student]);
    
    if (alerts.length === 0) {
        return null;
    }
    
    return (
        <Card className="bg-slate-50 border-slate-200">
            <CardContent className="pt-6">
                <h4 className="font-semibold text-slate-900 mb-4">🚦 Semáforo de Alerta</h4>
                <div className="flex flex-wrap gap-4">
                    {alerts.map((alert, idx) => {
                        const Icon = alert.icon;
                        const colors = {
                            red: { bg: 'bg-red-100', border: 'border-red-400', text: 'text-red-800', icon: 'text-red-600' },
                            yellow: { bg: 'bg-yellow-100', border: 'border-yellow-400', text: 'text-yellow-800', icon: 'text-yellow-600' },
                            green: { bg: 'bg-green-100', border: 'border-green-400', text: 'text-green-800', icon: 'text-green-600' },
                        };
                        const color = colors[alert.level];
                        
                        return (
                            <div 
                                key={idx} 
                                className={`flex items-center gap-3 px-4 py-3 rounded-lg border-2 ${color.bg} ${color.border}`}
                            >
                                <Icon className={`w-6 h-6 ${color.icon}`} />
                                <div>
                                    <p className={`font-semibold ${color.text}`}>{alert.area}</p>
                                    <p className="text-xs text-slate-600">
                                        {alert.level === 'red' && 'Evalúa bajo + Nota baja'}
                                        {alert.level === 'yellow' && 'Factores externos/metodológicos'}
                                        {alert.level === 'green' && 'Fortaleza consolidada'}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}