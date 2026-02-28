import React from "react";
import { Badge } from "@/components/ui/badge";
import { X, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

const PRESET_DIFFICULTIES = [
  "Lectoescritura", "Funciones Ejecutivas", "Cálculo", "Atención",
  "Memoria", "Comprensión Lectora", "Expresión Oral", "Motricidad",
  "Regulación Emocional", "Habilidades Sociales",
];

const PRESET_STRENGTHS = [
  "Creatividad", "Empatía", "Liderazgo", "Pensamiento Visual",
  "Habilidades Musicales", "Expresión Artística", "Resolución de Problemas",
  "Trabajo en Equipo", "Comunicación", "Perseverancia",
];

function TagPicker({ label, presets, selected, levels, onToggle, onLevelChange, color, bgColor }) {
  const [custom, setCustom] = React.useState("");

  const addCustom = () => {
    if (custom.trim() && !selected.includes(custom.trim())) {
      onToggle(custom.trim());
      setCustom("");
    }
  };

  return (
    <div>
      <p className="text-sm font-semibold text-slate-700 mb-3">{label}</p>
      <div className="flex flex-wrap gap-2 mb-3">
        {presets.map((tag) => {
          const isSelected = selected.includes(tag);
          return (
            <button
              key={tag}
              type="button"
              onClick={() => onToggle(tag)}
              className={`text-xs px-3 py-1.5 rounded-lg border transition-all duration-200
                ${isSelected
                  ? `${bgColor} ${color} border-transparent font-medium`
                  : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
                }`}
            >
              {isSelected && "✓ "}{tag}
            </button>
          );
        })}
      </div>
      <div className="flex gap-2 mb-4">
        <Input
          placeholder="Agregar personalizado..."
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCustom())}
          className="text-sm rounded-xl"
        />
        <Button type="button" variant="outline" size="icon" onClick={addCustom} className="rounded-xl flex-shrink-0">
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {selected.length > 0 && (
        <div className="space-y-3">
          {selected.map((tag) => (
            <div key={tag} className="flex items-center gap-3">
              <Badge className={`${bgColor} ${color} text-[11px] border-0 gap-1 flex-shrink-0`}>
                {tag}
                <button type="button" onClick={() => onToggle(tag)}>
                  <X className="w-3 h-3" />
                </button>
              </Badge>
              <Slider
                value={[levels?.[tag] || 3]}
                min={1}
                max={5}
                step={1}
                onValueChange={([v]) => onLevelChange(tag, v)}
                className="flex-1"
              />
              <span className="text-xs text-slate-500 w-4 text-center font-medium">{levels?.[tag] || 3}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DifficultyStrengthPicker({ form, setForm }) {
  const toggleDifficulty = (tag) => {
    const current = form.difficulties || [];
    const newLevels = { ...(form.difficulty_levels || {}) };
    if (current.includes(tag)) {
      delete newLevels[tag];
      setForm({ ...form, difficulties: current.filter((t) => t !== tag), difficulty_levels: newLevels });
    } else {
      newLevels[tag] = 3;
      setForm({ ...form, difficulties: [...current, tag], difficulty_levels: newLevels });
    }
  };

  const toggleStrength = (tag) => {
    const current = form.strengths || [];
    const newLevels = { ...(form.strength_levels || {}) };
    if (current.includes(tag)) {
      delete newLevels[tag];
      setForm({ ...form, strengths: current.filter((t) => t !== tag), strength_levels: newLevels });
    } else {
      newLevels[tag] = 3;
      setForm({ ...form, strengths: [...current, tag], strength_levels: newLevels });
    }
  };

  return (
    <div className="space-y-8">
      <TagPicker
        label="🔴 Dificultades"
        presets={PRESET_DIFFICULTIES}
        selected={form.difficulties || []}
        levels={form.difficulty_levels || {}}
        onToggle={toggleDifficulty}
        onLevelChange={(tag, val) =>
          setForm({ ...form, difficulty_levels: { ...(form.difficulty_levels || {}), [tag]: val } })
        }
        color="text-red-700"
        bgColor="bg-red-100"
      />
      <TagPicker
        label="🟢 Fortalezas"
        presets={PRESET_STRENGTHS}
        selected={form.strengths || []}
        levels={form.strength_levels || {}}
        onToggle={toggleStrength}
        onLevelChange={(tag, val) =>
          setForm({ ...form, strength_levels: { ...(form.strength_levels || {}), [tag]: val } })
        }
        color="text-emerald-700"
        bgColor="bg-emerald-100"
      />
    </div>
  );
}