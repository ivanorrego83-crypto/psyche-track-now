import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getEvaluaConfig } from "./evaluaConfig";

export default function EvaluaDataForm({ formData, setFormData }) {
    const config = getEvaluaConfig(formData.evalua_version);
    const cognitiveLabel = config.sectionLabels?.cognitive || "Capacidad Cognitiva";
    const readingLabel = config.sectionLabels?.reading || "Lectura";
    const writingLabel = config.sectionLabels?.writing || "Escritura";

    // Asegurar que todas las claves de evaluaConfig están inicializadas en formData
    React.useEffect(() => {
        if (formData.evalua_version && config) {
            const ensureKeysExist = (category, fields) => {
                const existing = formData[category] || {};
                const ensured = { ...existing };
                fields.forEach(field => {
                    if (!(field.key in ensured)) {
                        ensured[field.key] = undefined;
                    }
                });
                return ensured;
            };

            setFormData(prev => ({
                ...prev,
                evalua_cognitive: ensureKeysExist('evalua_cognitive', config.cognitive),
                evalua_reading:   ensureKeysExist('evalua_reading', config.reading),
                evalua_writing:   ensureKeysExist('evalua_writing', config.writing),
                evalua_math:      ensureKeysExist('evalua_math', config.math),
            }));
        }
    }, [formData.evalua_version, config]);

    const handleEvaluaChange = (category, field, value) => {
        setFormData(prev => ({
            ...prev,
            [category]: {
                ...prev[category],
                [field]: value !== '' && value !== undefined ? Number(value) : undefined
            }
        }));
    };

    const handleAcademicChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            academic_performance: {
                ...prev.academic_performance,
                [field]: value ? Number(value) : null
            }
        }));
    };

    return (
        <div className="space-y-6">
            <Card className="bg-purple-50 border-purple-200">
                <CardHeader>
                    <CardTitle className="text-lg">📊 Batería Evalúa - Resultados (Percentiles)</CardTitle>
                    {formData.evalua_version && (
                        <p className="text-sm text-slate-600 mt-1">Versión: {formData.evalua_version}</p>
                    )}
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Capacidad Cognitiva */}
                    <div>
                        <h4 className="font-semibold text-slate-900 mb-3">{cognitiveLabel}</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {config.cognitive.map(field => (
                                <div key={field.key} className="space-y-2">
                                    <Label htmlFor={field.key}>{field.label} (PC)</Label>
                                    <Input
                                        id={field.key}
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={formData.evalua_cognitive?.[field.key] || ''}
                                        onChange={(e) => handleEvaluaChange('evalua_cognitive', field.key, e.target.value)}
                                        placeholder="0-100"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Lectura */}
                    <div>
                        <h4 className="font-semibold text-slate-900 mb-3">{readingLabel}</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {config.reading.map(field => (
                                <div key={field.key} className="space-y-2">
                                    <Label htmlFor={field.key}>{field.label} (PC)</Label>
                                    <Input
                                        id={field.key}
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={formData.evalua_reading?.[field.key] || ''}
                                        onChange={(e) => handleEvaluaChange('evalua_reading', field.key, e.target.value)}
                                        placeholder="0-100"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Escritura */}
                    <div>
                        <h4 className="font-semibold text-slate-900 mb-3">{writingLabel}</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {config.writing.map(field => (
                                <div key={field.key} className="space-y-2">
                                    <Label htmlFor={field.key}>{field.label} (PC)</Label>
                                    <Input
                                        id={field.key}
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={formData.evalua_writing?.[field.key] || ''}
                                        onChange={(e) => handleEvaluaChange('evalua_writing', field.key, e.target.value)}
                                        placeholder="0-100"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Matemáticas */}
                    {config.math.length > 0 && (
                    <div>
                        <h4 className="font-semibold text-slate-900 mb-3">Matemáticas</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {config.math.map(field => (
                                <div key={field.key} className="space-y-2">
                                    <Label htmlFor={field.key}>{field.label} (PC)</Label>
                                    <Input
                                        id={field.key}
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={formData.evalua_math?.[field.key] || ''}
                                        onChange={(e) => handleEvaluaChange('evalua_math', field.key, e.target.value)}
                                        placeholder="0-100"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                    )}
                </CardContent>
            </Card>

            <Card className="bg-blue-50 border-blue-200">
                <CardHeader>
                    <CardTitle className="text-lg">🎓 Rendimiento Académico - Notas Finales</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <h4 className="font-semibold text-slate-900 mb-3">Lenguaje</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="language_s1">Semestre 1</Label>
                                <Input
                                    id="language_s1"
                                    type="number"
                                    step="0.1"
                                    min="1"
                                    max="7"
                                    value={formData.academic_performance?.language_s1 || ''}
                                    onChange={(e) => handleAcademicChange('language_s1', e.target.value)}
                                    placeholder="1.0 - 7.0"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="language_s2">Semestre 2</Label>
                                <Input
                                    id="language_s2"
                                    type="number"
                                    step="0.1"
                                    min="1"
                                    max="7"
                                    value={formData.academic_performance?.language_s2 || ''}
                                    onChange={(e) => handleAcademicChange('language_s2', e.target.value)}
                                    placeholder="1.0 - 7.0"
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 className="font-semibold text-slate-900 mb-3">Matemáticas</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="math_s1">Semestre 1</Label>
                                <Input
                                    id="math_s1"
                                    type="number"
                                    step="0.1"
                                    min="1"
                                    max="7"
                                    value={formData.academic_performance?.math_s1 || ''}
                                    onChange={(e) => handleAcademicChange('math_s1', e.target.value)}
                                    placeholder="1.0 - 7.0"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="math_s2">Semestre 2</Label>
                                <Input
                                    id="math_s2"
                                    type="number"
                                    step="0.1"
                                    min="1"
                                    max="7"
                                    value={formData.academic_performance?.math_s2 || ''}
                                    onChange={(e) => handleAcademicChange('math_s2', e.target.value)}
                                    placeholder="1.0 - 7.0"
                                />
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}