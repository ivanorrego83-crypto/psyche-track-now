import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getEvaluaConfig } from "./evaluaConfig";

export default function EvaluaForm({ form, setForm }) {
  const config = getEvaluaConfig(form.evalua_version);

  const updateEvalua = (section, field, value) => {
    const numValue = value === "" ? null : Number(value);
    setForm({
      ...form,
      [section]: { ...(form[section] || {}), [field]: numValue }
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <Label className="text-xs text-slate-500 font-medium">Versión Evalúa</Label>
        <Select
          value={form.evalua_version || ""}
          onValueChange={(v) => setForm({ ...form, evalua_version: v })}
        >
          <SelectTrigger className="mt-1 rounded-xl">
            <SelectValue placeholder="Seleccionar versión" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Evalúa 0">Evalúa 0 (Ed. Infantil 4 años)</SelectItem>
            <SelectItem value="Evalúa 1">Evalúa 1 (1º Primaria)</SelectItem>
            <SelectItem value="Evalúa 2">Evalúa 2 (2º Primaria)</SelectItem>
            <SelectItem value="Evalúa 4">Evalúa 4 (4º Primaria)</SelectItem>
            <SelectItem value="Evalúa 7">Evalúa 7 (1º ESO)</SelectItem>
            <SelectItem value="Evalúa 10">Evalúa 10 (4º ESO)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="border-t border-slate-200 pt-4">
        <h3 className="text-sm font-semibold text-slate-800 mb-3">Capacidad Cognitiva (Percentiles)</h3>
        <div className="grid grid-cols-3 gap-3">
          {config.cognitive.map(field => (
            <div key={field.key}>
              <Label className="text-xs text-slate-500">{field.label}</Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={form.evalua_cognitive?.[field.key] || ""}
                onChange={(e) => updateEvalua("evalua_cognitive", field.key, e.target.value)}
                placeholder="PC"
                className="mt-1 rounded-xl"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4">
        <h3 className="text-sm font-semibold text-slate-800 mb-3">Lectura (Percentiles)</h3>
        <div className="grid grid-cols-3 gap-3">
          {config.reading.map(field => (
            <div key={field.key}>
              <Label className="text-xs text-slate-500">{field.label}</Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={form.evalua_reading?.[field.key] || ""}
                onChange={(e) => updateEvalua("evalua_reading", field.key, e.target.value)}
                placeholder="PC"
                className="mt-1 rounded-xl"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4">
        <h3 className="text-sm font-semibold text-slate-800 mb-3">Escritura (Percentiles)</h3>
        <div className="grid grid-cols-3 gap-3">
          {config.writing.map(field => (
            <div key={field.key}>
              <Label className="text-xs text-slate-500">{field.label}</Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={form.evalua_writing?.[field.key] || ""}
                onChange={(e) => updateEvalua("evalua_writing", field.key, e.target.value)}
                placeholder="PC"
                className="mt-1 rounded-xl"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4">
        <h3 className="text-sm font-semibold text-slate-800 mb-3">Matemáticas (Percentiles)</h3>
        <div className="grid grid-cols-2 gap-3">
          {config.math.map(field => (
            <div key={field.key}>
              <Label className="text-xs text-slate-500">{field.label}</Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={form.evalua_math?.[field.key] || ""}
                onChange={(e) => updateEvalua("evalua_math", field.key, e.target.value)}
                placeholder="PC"
                className="mt-1 rounded-xl"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}