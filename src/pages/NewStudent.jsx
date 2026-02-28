import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Save, ArrowLeft, Camera, Upload } from "lucide-react";
import DifficultyStrengthPicker from "../components/student/DifficultyStrengthPicker";
import EvaluaForm from "../components/student/EvaluaForm";
import AcademicPerformanceForm from "../components/student/AcademicPerformanceForm";

export default function NewStudent() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    course: "",
    age: "",
    photo_url: "",
    family_context: "",
    diagnosis: "",
    difficulties: [],
    difficulty_levels: {},
    strengths: [],
    strength_levels: {},
    status: "active",
    evalua_version: "",
    evalua_cognitive: {},
    evalua_reading: {},
    evalua_writing: {},
    evalua_math: {},
    academic_performance: {},
  });

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm({ ...form, photo_url: file_url });
    setUploading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.full_name.trim() || !form.course.trim()) return;
    setSaving(true);
    const data = { ...form, age: form.age ? Number(form.age) : undefined };
    const created = await base44.entities.Student.create(data);
    setSaving(false);
    navigate(createPageUrl(`StudentProfile?id=${created.id}`));
  };

  return (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={() => navigate(createPageUrl("Students"))}
        className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver a Estudiantes
      </button>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-violet-500 to-indigo-600 p-6">
          <h1 className="text-xl font-bold text-white">Nuevo Estudiante</h1>
          <p className="text-sm text-violet-200 mt-1">Registra el expediente integral</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          {/* Photo & basic info */}
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="flex flex-col items-center gap-2">
              <label className="cursor-pointer group">
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                {form.photo_url ? (
                  <img src={form.photo_url} alt="Foto" className="w-24 h-24 rounded-2xl object-cover border-2 border-violet-200" />
                ) : (
                  <div className="w-24 h-24 rounded-2xl bg-slate-100 border-2 border-dashed border-slate-300 flex flex-col items-center justify-center gap-1 group-hover:border-violet-400 transition-colors">
                    {uploading ? (
                      <Upload className="w-5 h-5 text-slate-400 animate-bounce" />
                    ) : (
                      <Camera className="w-5 h-5 text-slate-400 group-hover:text-violet-500 transition-colors" />
                    )}
                    <span className="text-[10px] text-slate-400">Foto</span>
                  </div>
                )}
              </label>
            </div>
            <div className="flex-1 space-y-4">
              <div>
                <Label className="text-xs text-slate-500 font-medium">Nombre Completo *</Label>
                <Input
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  placeholder="Nombre del estudiante"
                  className="mt-1 rounded-xl"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-slate-500 font-medium">Curso *</Label>
                  <Input
                    value={form.course}
                    onChange={(e) => setForm({ ...form, course: e.target.value })}
                    placeholder="Ej: 3ro Básico"
                    className="mt-1 rounded-xl"
                    required
                  />
                </div>
                <div>
                  <Label className="text-xs text-slate-500 font-medium">Edad</Label>
                  <Input
                    type="number"
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: e.target.value })}
                    placeholder="Años"
                    className="mt-1 rounded-xl"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Context */}
          <div>
            <Label className="text-xs text-slate-500 font-medium">Contexto Familiar</Label>
            <Textarea
              value={form.family_context}
              onChange={(e) => setForm({ ...form, family_context: e.target.value })}
              placeholder="Dinámica familiar, estructura y clima emocional..."
              className="mt-1 rounded-xl min-h-[100px]"
            />
          </div>

          {/* Diagnosis */}
          <div>
            <Label className="text-xs text-slate-500 font-medium">Diagnóstico / Evaluaciones</Label>
            <Textarea
              value={form.diagnosis}
              onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
              placeholder="Resultados de evaluaciones estandarizadas..."
              className="mt-1 rounded-xl min-h-[80px]"
            />
          </div>

          {/* Evalúa Battery */}
          <div className="border-t border-slate-100 pt-6">
            <h2 className="text-base font-semibold text-slate-800 mb-4">Batería Evalúa</h2>
            <EvaluaForm form={form} setForm={setForm} />
          </div>

          {/* Academic Performance */}
          <div className="border-t border-slate-100 pt-6">
            <h2 className="text-base font-semibold text-slate-800 mb-4">Rendimiento Académico</h2>
            <AcademicPerformanceForm form={form} setForm={setForm} />
          </div>

          {/* Difficulties & Strengths */}
          <div className="border-t border-slate-100 pt-6">
            <h2 className="text-base font-semibold text-slate-800 mb-4">Matriz de Desempeño</h2>
            <DifficultyStrengthPicker form={form} setForm={setForm} />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(createPageUrl("Students"))}
              className="rounded-xl"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={saving}
              className="bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 rounded-xl gap-2 shadow-lg shadow-violet-500/20"
            >
              <Save className="w-4 h-4" />
              {saving ? "Guardando..." : "Crear Expediente"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}