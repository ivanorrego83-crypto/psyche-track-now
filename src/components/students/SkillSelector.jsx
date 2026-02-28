import React, { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Plus, X } from "lucide-react";

export default function SkillSelector({ label, color, skills, levels, onSkillsChange, onLevelsChange, suggestions }) {
    const [newSkill, setNewSkill] = useState('');

    const addSkill = (skill) => {
        if (skill && !skills.includes(skill)) {
            onSkillsChange([...skills, skill]);
            onLevelsChange({ ...levels, [skill]: 3 });
            setNewSkill('');
        }
    };

    const removeSkill = (skill) => {
        onSkillsChange(skills.filter(s => s !== skill));
        const newLevels = { ...levels };
        delete newLevels[skill];
        onLevelsChange(newLevels);
    };

    const updateLevel = (skill, level) => {
        onLevelsChange({ ...levels, [skill]: level });
    };

    return (
        <div className="space-y-3">
            <Label>{label}</Label>
            
            <div className="flex gap-2">
                <Input
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            addSkill(newSkill);
                        }
                    }}
                    placeholder={`Agregar ${label.toLowerCase()}...`}
                />
                <Button
                    type="button"
                    onClick={() => addSkill(newSkill)}
                    className="flex-shrink-0"
                >
                    <Plus className="w-4 h-4" />
                </Button>
            </div>

            {suggestions && suggestions.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {suggestions.map((suggestion) => (
                        !skills.includes(suggestion) && (
                            <Badge
                                key={suggestion}
                                variant="outline"
                                className="cursor-pointer hover:bg-slate-100"
                                onClick={() => addSkill(suggestion)}
                            >
                                <Plus className="w-3 h-3 mr-1" />
                                {suggestion}
                            </Badge>
                        )
                    ))}
                </div>
            )}

            <div className="space-y-3 mt-4">
                {skills.map((skill) => (
                    <div key={skill} className={`p-4 rounded-lg border-2 border-${color}-200 bg-${color}-50/50`}>
                        <div className="flex items-center justify-between mb-3">
                            <span className="font-medium text-slate-900">{skill}</span>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => removeSkill(skill)}
                                className="h-6 w-6"
                            >
                                <X className="w-4 h-4" />
                            </Button>
                        </div>
                        <div className="flex items-center gap-4">
                            <Slider
                                value={[levels[skill] || 3]}
                                onValueChange={([value]) => updateLevel(skill, value)}
                                min={1}
                                max={5}
                                step={1}
                                className="flex-1"
                            />
                            <span className={`text-sm font-semibold text-${color}-600 w-8 text-center`}>
                                {levels[skill] || 3}/5
                            </span>
                        </div>
                        <div className="flex justify-between text-xs text-slate-500 mt-1">
                            <span>Bajo</span>
                            <span>Alto</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}