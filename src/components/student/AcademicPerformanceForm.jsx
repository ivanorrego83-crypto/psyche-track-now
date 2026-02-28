import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function AcademicPerformanceForm({ form, setForm }) {
  const updatePerformance = (field, value) => {
    const numValue = value === "" ? null : Number(value);
    setForm({
      ...form,
      academic_performance: { ...(form.academic_performance || {}), [field]: numValue }
    });
  };

  return (
    <div className="space-y-6">
      <div className="border-t border-slate-200 pt-4">
        <h3 className="text-sm font-semibold text-slate-800 mb-3">Rendimiento Académico - Lenguaje</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-xs text-slate-500">Nota Final Semestre 1</Label>
            <Input
              type="number"
              step="0.1"
              min="1"
              max="7"
              value={form.academic_performance?.language_s1 || ""}
              onChange={(e) => updatePerformance("language_s1", e.target.value)}
              placeholder="Ej: 5.5"
              className="mt-1 rounded-xl"
            />
          </div>
          <div>
            <Label className="text-xs text-slate-500">Nota Final Semestre 2</Label>
            <Input
              type="number"
              step="0.1"
              min="1"
              max="7"
              value={form.academic_performance?.language_s2 || ""}
              onChange={(e) => updatePerformance("language_s2", e.target.value)}
              placeholder="Ej: 6.0"
              className="mt-1 rounded-xl"
            />
          </div>
        </div>
        <div className="mt-3">
          <Label className="text-xs text-slate-500">Observación (Lenguaje)</Label>
          <Textarea
            value={form.academic_performance?.language_observation || ""}
            onChange={(e) => updatePerformance("language_observation", e.target.value)}
            placeholder="Ej: Mejora en fluidez, falta comprensión"
            className="mt-1 rounded-xl min-h-[60px]"
          />
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4">
        <h3 className="text-sm font-semibold text-slate-800 mb-3">Rendimiento Académico - Matemáticas</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-xs text-slate-500">Nota Final Semestre 1</Label>
            <Input
              type="number"
              step="0.1"
              min="1"
              max="7"
              value={form.academic_performance?.math_s1 || ""}
              onChange={(e) => updatePerformance("math_s1", e.target.value)}
              placeholder="Ej: 4.8"
              className="mt-1 rounded-xl"
            />
          </div>
          <div>
            <Label className="text-xs text-slate-500">Nota Final Semestre 2</Label>
            <Input
              type="number"
              step="0.1"
              min="1"
              max="7"
              value={form.academic_performance?.math_s2 || ""}
              onChange={(e) => updatePerformance("math_s2", e.target.value)}
              placeholder="Ej: 5.2"
              className="mt-1 rounded-xl"
            />
          </div>
        </div>
        <div className="mt-3">
          <Label className="text-xs text-slate-500">Observación (Matemáticas)</Label>
          <Textarea
            value={form.academic_performance?.math_observation || ""}
            onChange={(e) => updatePerformance("math_observation", e.target.value)}
            placeholder="Ej: Dificultad en planteamiento de problemas"
            className="mt-1 rounded-xl min-h-[60px]"
          />
        </div>
      </div>
    </div>
  );
}