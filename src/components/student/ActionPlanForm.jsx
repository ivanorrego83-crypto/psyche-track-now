import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Target, Save } from "lucide-react";

export default function ActionPlanForm({ open, onOpenChange, studentId, difficulties, editPlan, onSaved, evaluaAreas }) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    target_area: "",
    strategies: "",
    status: "pending",
    progress: 0,
    due_date: "",
    semester: "",
    evalua_area: "",
  });

  useEffect(() => {
    if (editPlan) {
      setForm({
        title: editPlan.title || "",
        description: editPlan.description || "",
        target_area: editPlan.target_area || "",
        strategies: editPlan.strategies || "",
        status: editPlan.status || "pending",
        progress: editPlan.progress || 0,
        due_date: editPlan.due_date || "",
        semester: editPlan.semester || "",
        evalua_area: editPlan.evalua_area || "",
      });
    } else {
      setForm({
        title: "", description: "", target_area: difficulties?.[0] || "",
        strategies: "", status: "pending", progress: 0, due_date: "", semester: "", evalua_area: "",
      });
    }
  }, [editPlan, open, difficulties]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.target_area) return;
    setSaving(true);
    if (editPlan) {
      await base44.entities.ActionPlan.update(editPlan.id, form);
    } else {
      await base44.entities.ActionPlan.create({ student_id: studentId, ...form });
    }
    setSaving(false);
    onOpenChange(false);
    onSaved?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg rounded-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Target className="w-5 h-5 text-violet-500" />
            {editPlan ? "Editar Plan de Acción" : "Nuevo Plan de Acción"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div>
            <Label className="text-xs text-slate-500">Objetivo SMART *</Label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Ej: Mejorar la comprensión lectora al nivel esperado"
              className="mt-1 rounded-xl"
              required
            />
          </div>
          <div>
            <Label className="text-xs text-slate-500">Área Objetivo *</Label>
            <Select value={form.target_area} onValueChange={(v) => setForm({ ...form, target_area: v })}>
              <SelectTrigger className="mt-1 rounded-xl">
                <SelectValue placeholder="Seleccionar área" />
              </SelectTrigger>
              <SelectContent>
                {evaluaAreas && evaluaAreas.length > 0 && (
                  <>
                    <div className="px-2 py-1.5 text-xs font-semibold text-violet-700 bg-violet-50">Basado en Evalúa (Bajo rendimiento)</div>
                    {evaluaAreas.map((area) => (
                      <SelectItem key={area} value={area}>🎯 {area}</SelectItem>
                    ))}
                  </>
                )}
                {(difficulties || []).length > 0 && (
                  <>
                    <div className="px-2 py-1.5 text-xs font-semibold text-slate-600 bg-slate-50">Dificultades Manuales</div>
                    {(difficulties || []).map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </>
                )}
                <SelectItem value="Otro">Otro</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs text-slate-500">Descripción</Label>
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Detalles del objetivo..."
              className="mt-1 rounded-xl min-h-[80px]"
            />
          </div>
          <div>
            <Label className="text-xs text-slate-500">Estrategias de Intervención</Label>
            <Textarea
              value={form.strategies}
              onChange={(e) => setForm({ ...form, strategies: e.target.value })}
              placeholder="¿Qué haremos en el aula y en sesión individual?"
              className="mt-1 rounded-xl min-h-[80px]"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs text-slate-500">Fecha Límite</Label>
              <Input
                type="date"
                value={form.due_date}
                onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                className="mt-1 rounded-xl"
              />
            </div>
            <div>
              <Label className="text-xs text-slate-500">Semestre / Periodo</Label>
              <Input
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: e.target.value })}
                placeholder="Ej: 2025-1"
                className="mt-1 rounded-xl"
              />
            </div>
          </div>
          <Button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 rounded-xl gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? "Guardando..." : editPlan ? "Actualizar Plan" : "Crear Plan"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}