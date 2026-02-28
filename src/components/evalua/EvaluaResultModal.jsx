import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getEvaluaConfig } from "@/components/student/evaluaConfig";

const EVALUA_VERSIONS = ["Evalúa 0", "Evalúa 1", "Evalúa 2", "Evalúa 3", "Evalúa 4", "Evalúa 5", "Evalúa 6", "Evalúa 7", "Evalúa 8", "Evalúa 9", "Evalúa 10"];

export default function EvaluaResultModal({ students, result, onSubmit, onClose }) {
    const buildDefaultResults = (fields, existing = {}) => {
        // Only include keys valid for this version; preserve existing values, default to null (not 0) for unset
        const result = {};
        fields.forEach(f => {
            const val = (existing || {})[f.key];
            result[f.key] = (val !== null && val !== undefined) ? val : null;
        });
        return result;
    };

    const initFormData = (r, version) => {
        const cfg = getEvaluaConfig(version || r?.evalua_version || "");
        return {
            student_id: r?.student_id || "",
            evalua_version: r?.evalua_version || "",
            application_date: r?.application_date || format(new Date(), 'yyyy-MM-dd'),
            cognitive_results: buildDefaultResults(cfg.cognitive, r?.cognitive_results || {}),
            reading_results: buildDefaultResults(cfg.reading, r?.reading_results || {}),
            writing_results: buildDefaultResults(cfg.writing, r?.writing_results || {}),
            math_results: buildDefaultResults(cfg.math, r?.math_results || {}),
            observations: r?.observations || "",
            evaluator_name: r?.evaluator_name || "",
        };
    };

    const [formData, setFormData] = useState(() => initFormData(result));

    const config = getEvaluaConfig(formData.evalua_version);
    const sectionLabels = config.sectionLabels || {};
    const cognitiveLabel = sectionLabels.cognitive || "Cognitivo";
    const readingLabel = sectionLabels.reading || "Lectura";
    const writingLabel = sectionLabels.writing || "Escritura";
    const showMath = config.math && config.math.length > 0;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    const updateCognitive = (field, value) => {
        setFormData({
            ...formData,
            cognitive_results: { ...formData.cognitive_results, [field]: Number(value) }
        });
    };

    const updateReading = (field, value) => {
        setFormData({
            ...formData,
            reading_results: { ...formData.reading_results, [field]: Number(value) }
        });
    };

    const updateWriting = (field, value) => {
        setFormData({
            ...formData,
            writing_results: { ...formData.writing_results, [field]: Number(value) }
        });
    };

    const updateMath = (field, value) => {
        setFormData({
            ...formData,
            math_results: { ...formData.math_results, [field]: Number(value) }
        });
    };

    return (
        <Dialog open={true} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>
                        {result ? 'Editar Evaluación Evalúa' : 'Nueva Evaluación Evalúa'}
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Estudiante *</Label>
                            <Select
                                value={formData.student_id}
                                onValueChange={(value) => setFormData({ ...formData, student_id: value })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Seleccionar estudiante" />
                                </SelectTrigger>
                                <SelectContent>
                                    {students.map(student => (
                                        <SelectItem key={student.id} value={student.id}>
                                            {student.full_name} - {student.course}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Versión del Test *</Label>
                            <Select
                                value={formData.evalua_version}
                                onValueChange={(value) => {
                                    const cfg = getEvaluaConfig(value);
                                    setFormData({
                                        ...formData,
                                        evalua_version: value,
                                        cognitive_results: buildDefaultResults(cfg.cognitive, formData.cognitive_results),
                                        reading_results: buildDefaultResults(cfg.reading, formData.reading_results),
                                        writing_results: buildDefaultResults(cfg.writing, formData.writing_results),
                                        math_results: buildDefaultResults(cfg.math, formData.math_results),
                                    });
                                }}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Seleccionar versión" />
                                </SelectTrigger>
                                <SelectContent>
                                    {EVALUA_VERSIONS.map(version => (
                                        <SelectItem key={version} value={version}>
                                            {version}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Fecha de Aplicación *</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button variant="outline" className="w-full justify-start">
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {formData.application_date ? format(new Date(formData.application_date), "P", { locale: es }) : "Seleccionar fecha"}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar
                                        mode="single"
                                        selected={formData.application_date ? new Date(formData.application_date) : undefined}
                                        onSelect={(date) => setFormData({ ...formData, application_date: date ? format(date, 'yyyy-MM-dd') : '' })}
                                        locale={es}
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>

                        <div className="space-y-2">
                            <Label>Nombre del Evaluador</Label>
                            <Input
                                value={formData.evaluator_name}
                                onChange={(e) => setFormData({ ...formData, evaluator_name: e.target.value })}
                                placeholder="Nombre completo"
                            />
                        </div>
                    </div>

                    <Tabs defaultValue="cognitive" className="w-full">
                        <TabsList className={`grid w-full ${showMath ? 'grid-cols-4' : 'grid-cols-3'}`}>
                            <TabsTrigger value="cognitive">{cognitiveLabel}</TabsTrigger>
                            <TabsTrigger value="reading">{readingLabel}</TabsTrigger>
                            <TabsTrigger value="writing">{writingLabel}</TabsTrigger>
                            {showMath && <TabsTrigger value="math">Matemáticas</TabsTrigger>}
                        </TabsList>

                        <TabsContent value="cognitive" className="space-y-4 mt-4">
                            <p className="text-sm text-slate-500">Ingresa los percentiles (0-100) para cada área</p>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {config.cognitive.map(field => (
                                    <div key={field.key} className="space-y-2">
                                        <Label>{field.label}</Label>
                                        <Input
                                            type="number"
                                            min="0"
                                            max="100"
                                            value={formData.cognitive_results[field.key] ?? ''}
                                            onChange={(e) => updateCognitive(field.key, e.target.value)}
                                        />
                                    </div>
                                ))}
                            </div>
                        </TabsContent>

                        <TabsContent value="reading" className="space-y-4 mt-4">
                            <p className="text-sm text-slate-500">Ingresa los percentiles (0-100) para cada área</p>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {config.reading.map(field => (
                                    <div key={field.key} className="space-y-2">
                                        <Label>{field.label}</Label>
                                        <Input
                                            type="number"
                                            min="0"
                                            max="100"
                                            value={formData.reading_results[field.key] ?? ''}
                                            onChange={(e) => updateReading(field.key, e.target.value)}
                                        />
                                    </div>
                                ))}
                            </div>
                        </TabsContent>

                        <TabsContent value="writing" className="space-y-4 mt-4">
                            <p className="text-sm text-slate-500">Ingresa los percentiles (0-100) para cada área</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {config.writing.map(field => (
                                    <div key={field.key} className="space-y-2">
                                        <Label>{field.label}</Label>
                                        <Input
                                            type="number"
                                            min="0"
                                            max="100"
                                            value={formData.writing_results[field.key] ?? ''}
                                            onChange={(e) => updateWriting(field.key, e.target.value)}
                                        />
                                    </div>
                                ))}
                            </div>
                        </TabsContent>

                        {showMath && (
                            <TabsContent value="math" className="space-y-4 mt-4">
                                <p className="text-sm text-slate-500">Ingresa los percentiles (0-100) para cada área</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {config.math.map(field => (
                                        <div key={field.key} className="space-y-2">
                                            <Label>{field.label}</Label>
                                            <Input
                                                type="number"
                                                min="0"
                                                max="100"
                                                value={formData.math_results[field.key] ?? ''}
                                                onChange={(e) => updateMath(field.key, e.target.value)}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </TabsContent>
                        )}
                    </Tabs>

                    <div className="space-y-2">
                        <Label>Observaciones Generales</Label>
                        <Textarea
                            value={formData.observations}
                            onChange={(e) => setFormData({ ...formData, observations: e.target.value })}
                            placeholder="Notas adicionales sobre la evaluación..."
                            rows={4}
                        />
                    </div>

                    <div className="flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={onClose}>
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            className="bg-indigo-600 hover:bg-indigo-700"
                            disabled={!formData.student_id || !formData.evalua_version || !formData.application_date}
                        >
                            {result ? 'Actualizar' : 'Guardar'} Evaluación
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}