import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, TrendingUp, Target, Lightbulb, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function AIAnalysisPanel({ student, plans, achievements }) {
    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(false);

    const generateAnalysis = async () => {
        setLoading(true);
        try {
            const prompt = `Eres un psicopedagogo experto. Analiza la siguiente información de un estudiante y proporciona un análisis detallado:

INFORMACIÓN DEL ESTUDIANTE:
Nombre: ${student.full_name}
Curso: ${student.course}
Edad: ${student.age}

DIFICULTADES Y NIVELES:
${student.difficulties?.map((d, i) => `- ${d}: Nivel ${student.difficulty_levels?.[d] || 'N/A'}/5`).join('\n') || 'No registradas'}

FORTALEZAS Y NIVELES:
${student.strengths?.map((s, i) => `- ${s}: Nivel ${student.strength_levels?.[s] || 'N/A'}/5`).join('\n') || 'No registradas'}

RESULTADOS EVALÚA:
Versión: ${student.evalua_version || 'No registrada'}
${student.evalua_cognitive ? `
Capacidad Cognitiva:
- Atención: ${student.evalua_cognitive.attention}
- Razonamiento: ${student.evalua_cognitive.reasoning}
- Org. Perceptiva: ${student.evalua_cognitive.perceptual_org}
` : 'No disponible'}
${student.evalua_reading ? `
Lectura:
- Comprensión: ${student.evalua_reading.comprehension}
- Exactitud: ${student.evalua_reading.accuracy}
- Velocidad: ${student.evalua_reading.speed}
` : ''}

RENDIMIENTO ACADÉMICO:
${student.academic_performance ? `
Lenguaje S1: ${student.academic_performance.language_s1 || 'N/A'} | S2: ${student.academic_performance.language_s2 || 'N/A'}
Matemáticas S1: ${student.academic_performance.math_s1 || 'N/A'} | S2: ${student.academic_performance.math_s2 || 'N/A'}
` : 'No registrado'}

PLANES DE ACCIÓN (${plans?.length || 0}):
${plans?.slice(0, 5).map(p => `- ${p.title} (${p.status}): ${p.description?.substring(0, 100)}...`).join('\n') || 'Sin planes'}

LOGROS RECIENTES (${achievements?.length || 0}):
${achievements?.slice(0, 5).map(a => `- ${a.description} (${a.category})`).join('\n') || 'Sin logros'}

CONTEXTO FAMILIAR:
${student.family_context || 'No registrado'}

Por favor, proporciona un análisis estructurado en formato JSON con:
1. resumen_progreso: Un resumen ejecutivo del progreso actual del estudiante (2-3 párrafos)
2. patrones_identificados: Array de patrones encontrados en su rendimiento (cada uno con "patron" y "descripcion")
3. predicciones: Array de posibles dificultades futuras con nivel de riesgo (cada uno con "area", "riesgo" (bajo/medio/alto), y "justificacion")
4. intervenciones_sugeridas: Array de intervenciones personalizadas (cada una con "titulo", "descripcion", "fortaleza_utilizada", y "prioridad" (alta/media/baja))`;

            const result = await base44.integrations.Core.InvokeLLM({
                prompt: prompt,
                response_json_schema: {
                    type: "object",
                    properties: {
                        resumen_progreso: { type: "string" },
                        patrones_identificados: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    patron: { type: "string" },
                                    descripcion: { type: "string" }
                                }
                            }
                        },
                        predicciones: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    area: { type: "string" },
                                    riesgo: { type: "string" },
                                    justificacion: { type: "string" }
                                }
                            }
                        },
                        intervenciones_sugeridas: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    titulo: { type: "string" },
                                    descripcion: { type: "string" },
                                    fortaleza_utilizada: { type: "string" },
                                    prioridad: { type: "string" }
                                }
                            }
                        }
                    }
                }
            });

            setAnalysis(result);
        } catch (error) {
            console.error('Error generating analysis:', error);
        } finally {
            setLoading(false);
        }
    };

    const getRiskColor = (riesgo) => {
        if (riesgo === 'alto') return 'bg-red-100 text-red-700 border-red-200';
        if (riesgo === 'medio') return 'bg-yellow-100 text-yellow-700 border-yellow-200';
        return 'bg-green-100 text-green-700 border-green-200';
    };

    const getPriorityColor = (prioridad) => {
        if (prioridad === 'alta') return 'bg-red-100 text-red-700';
        if (prioridad === 'media') return 'bg-yellow-100 text-yellow-700';
        return 'bg-blue-100 text-blue-700';
    };

    return (
        <Card className="shadow-lg border-0 bg-gradient-to-br from-indigo-50 to-purple-50">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                            <Sparkles className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <CardTitle className="text-xl">Análisis con Inteligencia Artificial</CardTitle>
                            <p className="text-sm text-slate-600">Insights automáticos basados en datos del estudiante</p>
                        </div>
                    </div>
                    {!analysis && (
                        <Button
                            onClick={generateAnalysis}
                            disabled={loading}
                            className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Generando...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="w-4 h-4 mr-2" />
                                    Generar Análisis
                                </>
                            )}
                        </Button>
                    )}
                </div>
            </CardHeader>

            {analysis && (
                <CardContent className="space-y-6">
                    {/* Resumen del Progreso */}
                    <div className="bg-white rounded-xl p-5 shadow-sm border border-indigo-100">
                        <div className="flex items-center gap-2 mb-3">
                            <TrendingUp className="w-5 h-5 text-indigo-600" />
                            <h3 className="font-semibold text-lg text-slate-900">Resumen del Progreso</h3>
                        </div>
                        <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                            {analysis.resumen_progreso}
                        </p>
                    </div>

                    {/* Patrones Identificados */}
                    {analysis.patrones_identificados?.length > 0 && (
                        <div className="bg-white rounded-xl p-5 shadow-sm border border-indigo-100">
                            <div className="flex items-center gap-2 mb-4">
                                <Target className="w-5 h-5 text-indigo-600" />
                                <h3 className="font-semibold text-lg text-slate-900">Patrones Identificados</h3>
                            </div>
                            <div className="space-y-3">
                                {analysis.patrones_identificados.map((patron, idx) => (
                                    <div key={idx} className="p-4 bg-indigo-50 rounded-lg border border-indigo-100">
                                        <h4 className="font-semibold text-indigo-900 mb-2">{patron.patron}</h4>
                                        <p className="text-sm text-slate-700">{patron.descripcion}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Predicciones y Riesgos */}
                    {analysis.predicciones?.length > 0 && (
                        <div className="bg-white rounded-xl p-5 shadow-sm border border-indigo-100">
                            <div className="flex items-center gap-2 mb-4">
                                <TrendingUp className="w-5 h-5 text-indigo-600" />
                                <h3 className="font-semibold text-lg text-slate-900">Predicciones y Alertas</h3>
                            </div>
                            <div className="space-y-3">
                                {analysis.predicciones.map((pred, idx) => (
                                    <div key={idx} className={`p-4 rounded-lg border ${getRiskColor(pred.riesgo)}`}>
                                        <div className="flex items-start justify-between mb-2">
                                            <h4 className="font-semibold">{pred.area}</h4>
                                            <Badge className={getRiskColor(pred.riesgo)}>
                                                Riesgo {pred.riesgo}
                                            </Badge>
                                        </div>
                                        <p className="text-sm">{pred.justificacion}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Intervenciones Sugeridas */}
                    {analysis.intervenciones_sugeridas?.length > 0 && (
                        <div className="bg-white rounded-xl p-5 shadow-sm border border-indigo-100">
                            <div className="flex items-center gap-2 mb-4">
                                <Lightbulb className="w-5 h-5 text-indigo-600" />
                                <h3 className="font-semibold text-lg text-slate-900">Intervenciones Personalizadas</h3>
                            </div>
                            <div className="space-y-4">
                                {analysis.intervenciones_sugeridas.map((interv, idx) => (
                                    <div key={idx} className="p-4 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg border border-purple-100">
                                        <div className="flex items-start justify-between mb-2">
                                            <h4 className="font-semibold text-slate-900">{interv.titulo}</h4>
                                            <Badge className={getPriorityColor(interv.prioridad)}>
                                                {interv.prioridad}
                                            </Badge>
                                        </div>
                                        <p className="text-sm text-slate-700 mb-2">{interv.descripcion}</p>
                                        {interv.fortaleza_utilizada && (
                                            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-purple-200">
                                                <span className="text-xs text-purple-700 font-medium">
                                                    💪 Palanca de cambio:
                                                </span>
                                                <span className="text-xs text-slate-700">{interv.fortaleza_utilizada}</span>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="flex justify-center pt-4">
                        <Button
                            onClick={generateAnalysis}
                            disabled={loading}
                            variant="outline"
                            size="sm"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Regenerando...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="w-4 h-4 mr-2" />
                                    Regenerar Análisis
                                </>
                            )}
                        </Button>
                    </div>
                </CardContent>
            )}

            {!analysis && !loading && (
                <CardContent>
                    <div className="text-center py-8 text-slate-500">
                        <Sparkles className="w-12 h-12 mx-auto mb-3 text-indigo-300" />
                        <p>Haz clic en "Generar Análisis" para obtener insights con IA</p>
                        <p className="text-sm mt-2">El análisis incluye resumen de progreso, patrones, predicciones e intervenciones personalizadas</p>
                    </div>
                </CardContent>
            )}
        </Card>
    );
}