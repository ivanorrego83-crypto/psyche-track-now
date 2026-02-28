import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, X } from "lucide-react";

export default function SkillsChecklistEditor({ skills, onChange }) {
  const [newSkill, setNewSkill] = useState("");

  const handleAdd = () => {
    if (!newSkill.trim()) return;
    onChange([...(skills || []), newSkill.trim()]);
    setNewSkill("");
  };

  const handleRemove = (index) => {
    onChange((skills || []).filter((_, i) => i !== index));
  };

  const suggestions = [
    "Se apoya en su buena memoria visual",
    "Usa organizadores gráficos",
    "Aplica estrategias de anticipación",
    "Relaciona con experiencias previas",
    "Usa autoinstrucciones verbales"
  ];

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input
          value={newSkill}
          onChange={(e) => setNewSkill(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAdd())}
          placeholder="Ej: Se apoya en su buena memoria visual"
          className="rounded-xl"
        />
        <Button
          type="button"
          onClick={handleAdd}
          size="icon"
          className="rounded-xl bg-indigo-500 hover:bg-indigo-600"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {skills && skills.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {skills.map((skill, i) => (
            <Badge key={i} variant="secondary" className="gap-1.5 pl-3 pr-2 py-1">
              {skill}
              <button
                type="button"
                onClick={() => handleRemove(i)}
                className="hover:bg-slate-300 rounded-full p-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {(!skills || skills.length === 0) && (
        <div className="text-xs text-slate-500">
          <p className="mb-1">Sugerencias:</p>
          <div className="flex flex-wrap gap-1.5">
            {suggestions.map((sug, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onChange([...(skills || []), sug])}
                className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1 rounded"
              >
                + {sug}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}