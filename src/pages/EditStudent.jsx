import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Save, ArrowLeft, Camera, Upload, X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import DifficultyStrengthPicker from "../components/student/DifficultyStrengthPicker";
import AcademicPerformanceForm from "../components/student/AcademicPerformanceForm";
import EvaluaDataForm from "../components/student/EvaluaDataForm";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const mergeNonNull = (base = {}, incoming = {}) => {
  const merged = { ...(base || {}) };
  for (const [k, v] of Object.entries(incoming || {})) {
    if (v !== null && v !== undefined) merged[k] = v;
  }
  return merged;
};

export default function EditStudent() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const urlParams = new URLSearchParams(window.location.search);
  const studentId = urlParams.get("id");

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(null);

  const { data: student } = useQuery({
    queryKey: ["student", studentId],
    queryFn: () => base44.entities.Student.filter({ id: studentId }).then(r => r[0]),
    enabled: !!studentId,
  });

  const { data: evaluaResults } = useQuery({
    queryKey: ["evaluaResults", studentId],
    queryFn: () => base44.entities.EvaluaResult.filter({ student_id: studentId }),
    enabled: !!studentId,
  });

  useEffect(() => {
    if (student && evaluaResults !== undefined && !form) {
      // For Evalúa 0, keys are custom (clasificacion, series, etc.) — stored in EvaluaResult cognitive_results
      const matchingResult = evaluaResults.find(r => r.student_id === studentId);
      setForm({
        full_name: student.full_name || "",
        course: student.course || "",
        age: student.age || "",
        photo_url: student.photo_url || "",
        family_context: student.family_context || "",
        diagnosis: student.diagnosis || "",
        difficulties: student.difficulties || [],
        difficulty_levels: student.difficulty_levels || {},
        strengths: student.strengths || [],
        strength_levels: student.strength_levels || {},
        status: student.status || "active",
        evalua_version: student.evalua_version || "",
        // EvaluaResult is the SOLE source of truth — never use student.evalua_cognitive as base
        // student.evalua_cognitive lacks custom keys (perceptual_org2, etc.) — EvaluaResult has them all
        evalua_cognitive: matchingResult?.cognitive_results || student.evalua_cognitive || {},
        evalua_reading:   matchingResult?.reading_results   || student.evalua_reading   || {},
        evalua_writing:   matchingResult?.writing_results   || student.evalua_writing   || {},
        evalua_math:      matchingResult?.math_results      || student.evalua_math      || {},
        academic_performance: student.academic_performance || {},
      });
    }
  }, [student, form, evaluaResults]);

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

    const filterNonNull = (obj = {}) => {
      const result = {};
      for (const [k, v] of Object.entries(obj || {})) {
        if (v !== null && v !== undefined) result[k] = v;
      }
      return result;
    };

    const studentData = {
      full_name: form.full_name,
      course: form.course,
      age: form.age ? Number(form.age) : undefined,
      photo_url: form.photo_url || null,
      family_context: form.family_context,
      diagnosis: form.diagnosis,
      difficulties: form.difficulties,
      difficulty_levels: form.difficulty_levels,
      strengths: form.strengths,
      strength_levels: form.strength_levels,
      status: form.status,
      evalua_version: form.evalua_version,
      evalua_cognitive: form.evalua_cognitive,
      evalua_reading: form.evalua_reading,
      evalua_writing: form.evalua_writing,
      evalua_math: form.evalua_math,
      academic_performance: form.academic_performance,
    };
    await base44.entities.Student.update(studentId, studentData);

    // Sync EvaluaResult — always write all non-null form values (source of truth)
    if (form.evalua_version) {
      const existing = await base44.entities.EvaluaResult.filter({ student_id: studentId });
      const existingRecord = existing?.length > 0 ? existing[0] : null;
      const resultData = {
        student_id: studentId,
        evalua_version: form.evalua_version,
        application_date: existingRecord?.application_date || new Date().toISOString().split('T')[0],
        cognitive_results: { ...(existingRecord?.cognitive_results || {}), ...(form.evalua_cognitive || {}) },
        reading_results:   { ...(existingRecord?.reading_results   || {}), ...(form.evalua_reading   || {}) },
        writing_results:   { ...(existingRecord?.writing_results   || {}), ...(form.evalua_writing   || {}) },
        math_results:      { ...(existingRecord?.math_results      || {}), ...(form.evalua_math      || {}) },
      };
      if (existingRecord) {
        await base44.entities.EvaluaResult.update(existingRecord.id, resultData);
      } else {
        await base44.entities.EvaluaResult.create(resultData);
      }
    }

    queryClient.invalidateQueries({ queryKey: ['students'] });
    queryClient.invalidateQueries({ queryKey: ['student', studentId] });
    queryClient.invalidateQueries({ queryKey: ['evaluaResults'] });
    setSaving(false);
    navigate(createPageUrl(`StudentProfile?id=${studentId}`));
  };

  if (!form) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={() => navigate(createPageUrl(`StudentProfile?id=${studentId}`))}
        className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver al Perfil
      </button>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-violet-500 to-indigo-600 p-6">
          <h1 className="text-xl font-bold text-white">Editar Expediente</h1>
          <p className="text-sm text-violet-200 mt-1">{form.full_name}</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="flex flex-col items-center gap-2">
              <label className="cursor-pointer group">
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                {form.photo_url ? (
                  <img src={form.photo_url} alt="Foto" className="w-24 h-24 rounded-2xl object-cover border-2 border-violet-200" />
                ) : (
                  <div className="w-24 h-24 rounded-2xl bg-slate-100 border-2 border-dashed border-slate-300 flex flex-col items-center justify-center gap-1 group-hover:border-violet-400 transition-colors">
                    {uploading ? <Upload className="w-5 h-5 text-slate-400 animate-bounce" /> : <Camera className="w-5 h-5 text-slate-400" />}
                    <span className="text-[10px] text-slate-400">Foto</span>
                  </div>
                )}
              </label>
              {form.photo_url && (
                <button
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, photo_url: '' }))}
                  className="flex items-center gap-1 text-xs text-red-500 border border-red-200 hover:bg-red-50 rounded-lg px-2 py-1 transition-colors"
                >
                  <X className="w-3 h-3" />
                  Eliminar Foto
                </button>
              )}
            </div>
            <div className="flex-1 space-y-4">
              <div>
                <Label className="text-xs text-slate-500 font-medium">Nombre Completo *</Label>
                <Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="mt-1 rounded-xl" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-slate-500 font-medium">Curso *</Label>
                  <Input value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} className="mt-1 rounded-xl" required />
                </div>
                <div>
                  <Label className="text-xs text-slate-500 font-medium">Edad</Label>
                  <Input type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} className="mt-1 rounded-xl" />
                </div>
              </div>
              <div>
                <Label className="text-xs text-slate-500 font-medium">Estado</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger className="mt-1 rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Activo</SelectItem>
                    <SelectItem value="inactive">Inactivo</SelectItem>
                    <SelectItem value="graduated">Graduado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div>
            <Label className="text-xs text-slate-500 font-medium">Contexto Familiar</Label>
            <Textarea value={form.family_context} onChange={(e) => setForm({ ...form, family_context: e.target.value })} className="mt-1 rounded-xl min-h-[100px]" />
          </div>
          <div>
            <Label className="text-xs text-slate-500 font-medium">Diagnóstico / Evaluaciones</Label>
            <Textarea value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} className="mt-1 rounded-xl min-h-[80px]" />
          </div>

          <div className="border-t border-slate-100 pt-6">
            <Tabs defaultValue="matrix" className="space-y-4">
              <TabsList className="bg-slate-100 p-1 rounded-lg">
                <TabsTrigger value="matrix" className="rounded-md text-sm">
                  Matriz de Desempeño
                </TabsTrigger>
                <TabsTrigger value="evalua" className="rounded-md text-sm">
                  Batería Evalúa
                </TabsTrigger>
              </TabsList>
              <TabsContent value="matrix">
                <DifficultyStrengthPicker form={form} setForm={setForm} />
              </TabsContent>
              <TabsContent value="evalua">
                <EvaluaDataForm formData={form} setFormData={setForm} />
              </TabsContent>
            </Tabs>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => navigate(createPageUrl(`StudentProfile?id=${studentId}`))} className="rounded-xl">Cancelar</Button>
            <Button type="submit" disabled={saving} className="bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 rounded-xl gap-2 shadow-lg shadow-violet-500/20">
              <Save className="w-4 h-4" />
              {saving ? "Guardando..." : "Guardar Cambios"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}