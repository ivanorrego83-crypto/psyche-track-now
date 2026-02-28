import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function AchievementModal({ isOpen, onClose, onSubmit, isLoading, studentStrengths }) {
    const [formData, setFormData] = useState({
        description: '',
        category: 'socioemocional',
        related_strength: '',
        impact_level: 'moderate',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
        setFormData({
            description: '',
            category: 'socioemocional',
            related_strength: '',
            impact_level: 'moderate',
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold">Registrar Logro</DialogTitle>
                    <p className="text-sm text-slate-500 mt-2">
                        Documenta los pequeños grandes éxitos del estudiante
                    </p>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 mt-4">
                    <div className="space-y-2">
                        <Label htmlFor="description">Descripción del Logro *</Label>
                        <Textarea
                            id="description"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            required
                            rows={4}
                            placeholder="Ej: Hoy mostró mayor tolerancia a la frustración durante la actividad de matemáticas..."
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="category">Categoría</Label>
                            <Select
                                value={formData.category}
                                onValueChange={(value) => setFormData({ ...formData, category: value })}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="socioemocional">Socioemocional</SelectItem>
                                    <SelectItem value="academico">Académico</SelectItem>
                                    <SelectItem value="conductual">Conductual</SelectItem>
                                    <SelectItem value="cognitivo">Cognitivo</SelectItem>
                                    <SelectItem value="comunicativo">Comunicativo</SelectItem>
                                    <SelectItem value="otro">Otro</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="impact_level">Nivel de Impacto</Label>
                            <Select
                                value={formData.impact_level}
                                onValueChange={(value) => setFormData({ ...formData, impact_level: value })}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="minor">Menor ⭐</SelectItem>
                                    <SelectItem value="moderate">Moderado ⭐⭐</SelectItem>
                                    <SelectItem value="significant">Significativo ⭐⭐⭐</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {studentStrengths && studentStrengths.length > 0 && (
                        <div className="space-y-2">
                            <Label htmlFor="related_strength">Fortaleza Relacionada (Opcional)</Label>
                            <Select
                                value={formData.related_strength}
                                onValueChange={(value) => setFormData({ ...formData, related_strength: value })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Seleccionar fortaleza..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {studentStrengths.map((strength) => (
                                        <SelectItem key={strength} value={strength}>
                                            {strength}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white"
                        >
                            {isLoading ? 'Guardando...' : 'Registrar Logro'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}