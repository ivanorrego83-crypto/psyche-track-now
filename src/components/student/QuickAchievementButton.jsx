import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Trophy, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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

const categories = [
  { value: "socioemocional", label: "Socioemocional" },
  { value: "academico", label: "Académico" },
  { value: "conductual", label: "Conductual" },
  { value: "cognitivo", label: "Cognitivo" },
  { value: "comunicativo", label: "Comunicativo" },
  { value: "otro", label: "Otro" },
];

const impacts = [
  { value: "minor", label: "Menor" },
  { value: "moderate", label: "Moderado" },
  { value: "significant", label: "Significativo" },
];

export default function QuickAchievementButton({ studentId, strengths, onCreated }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    description: "",
    category: "socioemocional",
    impact_level: "moderate",
    related_strength: "",
  });

  const handleSave = async () => {
    if (!form.description.trim()) return;
    setSaving(true);
    await base44.entities.Achievement.create({
      student_id: studentId,
      ...form,
    });
    setSaving(false);
    setOpen(false);
    setForm({ description: "", category: "socioemocional", impact_level: "moderate", related_strength: "" });
    onCreated?.();
  };

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-lg shadow-amber-500/20 rounded-xl gap-2"
      >
        <Trophy className="w-4 h-4" />
        Logro Detectado
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="w-5 h-5 text-amber-500" />
              Registrar un Logro
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <Textarea
              placeholder="Ej: Hoy mostró mayor tolerancia a la frustración durante la actividad grupal..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="min-h-[100px] rounded-xl"
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-500 font-medium mb-1 block">Categoría</label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs text-slate-500 font-medium mb-1 block">Nivel de Impacto</label>
                <Select value={form.impact_level} onValueChange={(v) => setForm({ ...form, impact_level: v })}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {impacts.map((i) => (
                      <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {strengths && strengths.length > 0 && (
              <div>
                <label className="text-xs text-slate-500 font-medium mb-1 block">Fortaleza Relacionada</label>
                <Select value={form.related_strength} onValueChange={(v) => setForm({ ...form, related_strength: v })}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Seleccionar..." />
                  </SelectTrigger>
                  <SelectContent>
                    {strengths.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <Button
              onClick={handleSave}
              disabled={saving || !form.description.trim()}
              className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 rounded-xl"
            >
              {saving ? "Guardando..." : "Registrar Logro"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}