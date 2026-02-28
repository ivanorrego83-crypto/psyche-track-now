import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import SkillsChecklistEditor from "../student/SkillsChecklistEditor";

export default function ActionPlanModal({ isOpen, onClose, onSubmit, plan, isLoading, studentDifficulties }) {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        target_area: '',
        strategies: '',
        strength_used: '',
        skills_checklist: [],
        strategy_effectiveness: 'in_progress',
        status: 'pending',
        progress: 0,
        due_date: '',
        semester: '',
    });

    useEffect(() => {
        if (plan) {
            setFormData({
                title: plan.title || '',
                description: plan.description || '',
                target_area: plan.target_area || '',
                strategies: plan.strategies || '',
                strength_used: plan.strength_used || '',
                skills_checklist: plan.skills_checklist || [],
                strategy_effectiveness: plan.strategy_effectiveness || 'in_progress',
                status: plan.status || 'pending',
                progress: plan.progress || 0,
                due_date: plan.due_date || '',
                semester: plan.semester || '',
            });
        } else {
            setFormData({
                title: '',
                description: '',
                target_area: '',
                strategies: '',
                strength_used: '',
                skills_checklist: [],
                strategy_effectiveness: 'in_progress',
                status: 'pending',
                progress: 0,
                due_date: '',
                semester: '',
            });
        }
    }, [plan, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold">
                        {plan ? 'Editar Plan de Acción' : 'Nuevo Plan de Acción'}
                    </DialogTitle>
                    <p className="text-sm text-slate-500 mt-2">
                        Define objetivos SMART y estrategias de intervención
                    </p>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 mt-4">
                    <div className="space-y-2">
                        <Label htmlFor="title">Título del Objetivo SMART *</Label>
                        <Input
                            id="title"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                            placeholder="Ej: Mejorar comprensión lectora en textos narrativos"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Descripción Detallada</Label>
                        <Textarea
                            id="description"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            rows={3}
                            placeholder="Describe el objetivo de manera específica, medible y alcanzable..."
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="target_area">Área de Dificultad *</Label>
                            {studentDifficulties && studentDifficulties.length > 0 ? (
                                <Select
                                    value={formData.target_area}
                                    onValueChange={(value) => setFormData({ ...formData, target_area: value })}
                                    required
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Seleccionar área..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {studentDifficulties.map((difficulty) => (
                                            <SelectItem key={difficulty} value={difficulty}>
                                                {difficulty}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            ) : (
                                <Input
                                    id="target_area"
                                    value={formData.target_area}
                                    onChange={(e) => setFormData({ ...formData, target_area: e.target.value })}
                                    required
                                    placeholder="Ej: Lectoescritura"
                                />
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="status">Estado</Label>
                            <Select
                                value={formData.status}
                                onValueChange={(value) => setFormData({ ...formData, status: value })}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="pending">Pendiente</SelectItem>
                                    <SelectItem value="in_progress">En Curso</SelectItem>
                                    <SelectItem value="achieved">Logrado</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="strategies">Estrategias de Intervención</Label>
                        <Textarea
                            id="strategies"
                            value={formData.strategies}
                            onChange={(e) => setFormData({ ...formData, strategies: e.target.value })}
                            rows={4}
                            placeholder="Describe qué harás en el aula y en sesión individual..."
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="strength_used">Palanca de Cambio (Fortaleza a Usar)</Label>
                        <Input
                            id="strength_used"
                            value={formData.strength_used}
                            onChange={(e) => setFormData({ ...formData, strength_used: e.target.value })}
                            placeholder="Ej: Razonamiento Analógico para buscar patrones en ortografía"
                        />
                        <p className="text-xs text-slate-500">
                            Elige una fortaleza para "empujar" la dificultad
                        </p>
                    </div>

                    <div className="space-y-2">
                        <Label>Habilidades Observadas (Checklist)</Label>
                        <SkillsChecklistEditor
                            skills={formData.skills_checklist}
                            onChange={(skills) => setFormData({ ...formData, skills_checklist: skills })}
                        />
                    </div>

                    <div className="space-y-3">
                        <Label htmlFor="progress">Progreso: {formData.progress}%</Label>
                        <Slider
                            id="progress"
                            value={[formData.progress]}
                            onValueChange={([value]) => setFormData({ ...formData, progress: value })}
                            min={0}
                            max={100}
                            step={5}
                        />
                        <div className="flex justify-between text-xs text-slate-500">
                            <span>0%</span>
                            <span>50%</span>
                            <span>100%</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="due_date">Fecha Límite</Label>
                            <Input
                                id="due_date"
                                type="date"
                                value={formData.due_date}
                                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="semester">Semestre / Periodo</Label>
                            <Input
                                id="semester"
                                value={formData.semester}
                                onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                                placeholder="Ej: 1er Semestre 2024"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white"
                        >
                            {isLoading ? 'Guardando...' : plan ? 'Actualizar' : 'Crear Plan'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}