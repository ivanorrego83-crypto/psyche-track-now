import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Search, FileText, TrendingUp, Calendar, User, ChevronRight, Edit, Brain, BookOpen, PenLine, Calculator } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import EvaluaResultModal from "../components/evalua/EvaluaResultModal";
import EvaluaHistoryChart from "../components/evalua/EvaluaHistoryChart";
import { getEvaluaConfig } from "../components/student/evaluaConfig";
import { createPageUrl } from "@/utils";
import { Link } from "react-router-dom";

const EVALUA_VERSIONS = [
    "Evalúa 0","Evalúa 1","Evalúa 2","Evalúa 3","Evalúa 4",
    "Evalúa 5","Evalúa 6","Evalúa 7","Evalúa 8","Evalúa 9","Evalúa 10"
];

const getScoreColor = (score) => {
    if (score === null || score === undefined || score === "") return "text-slate-400 bg-slate-50";
    if (score >= 75) return "text-green-700 bg-green-50 border border-green-200";
    if (score >= 50) return "text-yellow-700 bg-yellow-50 border border-yellow-200";
    if (score >= 25) return "text-orange-700 bg-orange-50 border border-orange-200";
    return "text-red-700 bg-red-50 border border-red-200";
};

const getScoreLabel = (score) => {
    if (score === null || score === undefined || score === "") return "—";
    if (score >= 75) return "Alto";
    if (score >= 50) return "Medio";
    if (score >= 25) return "Bajo";
    return "Muy Bajo";
};

const sectionIcon = { cognitive: Brain, reading: BookOpen, writing: PenLine, math: Calculator };
const sectionColor = {
    cognitive: "from-indigo-500 to-indigo-600",
    reading:   "from-sky-500 to-sky-600",
    writing:   "from-emerald-500 to-emerald-600",
    math:      "from-amber-500 to-amber-600",
};

function ScoreField({ label, value }) {
    const display = (value !== null && value !== undefined && value !== "") ? value : null;
    return (
        <div className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
            <span className="text-sm text-slate-600">{label}</span>
            {display !== null ? (
                <span className={`text-sm font-semibold px-2 py-0.5 rounded-md ${getScoreColor(display)}`}>
                    {display} <span className="font-normal text-xs opacity-70">({getScoreLabel(display)})</span>
                </span>
            ) : (
                <span className="text-sm text-slate-300 italic">Sin datos</span>
            )}
        </div>
    );
}

function SectionCard({ title, icon: Icon, gradient, fields, results }) {
    if (!fields || fields.length === 0) return null;
    const avg = fields.reduce((acc, f) => {
        const v = results?.[f.key];
        return (v !== null && v !== undefined && v !== "") ? { sum: acc.sum + Number(v), count: acc.count + 1 } : acc;
    }, { sum: 0, count: 0 });
    const avgScore = avg.count > 0 ? Math.round(avg.sum / avg.count) : null;

    return (
        <Card className="border-0 shadow-md overflow-hidden">
            <CardHeader className={`bg-gradient-to-r ${gradient} text-white py-3 px-4`}>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4" />
                        <CardTitle className="text-sm font-semibold">{title}</CardTitle>
                    </div>
                    {avgScore !== null && (
                        <div className="text-right">
                            <span className="text-lg font-bold">{avgScore}</span>
                            <span className="text-xs ml-1 opacity-80">prom.</span>
                        </div>
                    )}
                </div>
            </CardHeader>
            <CardContent className="p-4">
                {fields.map(f => (
                    <ScoreField key={f.key} label={f.label} value={results?.[f.key]} />
                ))}
            </CardContent>
        </Card>
    );
}

function ResultCard({ result, student, onEdit, onGenerateReport }) {
    const [expanded, setExpanded] = useState(false);
    const cfg = getEvaluaConfig(result.evalua_version);
    const sectionLabels = cfg.sectionLabels || {};

    return (
        <Card className="shadow-md border-0 bg-white hover:shadow-lg transition-shadow">
            <CardContent className="p-0">
                {/* Header row */}
                <div className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                            <User className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <Link
                                    to={createPageUrl(`StudentProfile?id=${result.student_id}`)}
                                    className="font-semibold text-slate-900 hover:text-indigo-600 transition-colors"
                                >
                                    {student?.full_name || "Desconocido"}
                                </Link>
                                <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200 text-xs">
                                    {result.evalua_version}
                                </Badge>
                            </div>
                            <div className="flex items-center gap-3 mt-0.5 text-xs text-slate-500">
                                {student?.course && <span>{student.course}</span>}
                                {result.application_date && (
                                    <span className="flex items-center gap-1">
                                        <Calendar className="w-3 h-3" />
                                        {format(new Date(result.application_date + "T12:00:00"), "d MMM yyyy", { locale: es })}
                                    </span>
                                )}
                                {result.evaluator_name && <span>Evaluador: {result.evaluator_name}</span>}
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => onEdit(result)} className="text-slate-500 hover:text-indigo-600">
                            <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => onGenerateReport(result)} className="text-slate-500 hover:text-slate-800">
                            <FileText className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setExpanded(!expanded)} className="text-slate-500">
                            <ChevronRight className={`w-4 h-4 transition-transform ${expanded ? "rotate-90" : ""}`} />
                        </Button>
                    </div>
                </div>

                {/* Collapsed summary: mini score bars */}
                {!expanded && (
                    <div className="px-4 pb-4 grid grid-cols-2 md:grid-cols-4 gap-2">
                        {[
                            { key: "cognitive", results: result.cognitive_results, fields: cfg.cognitive, label: sectionLabels.cognitive || "Cognitivo" },
                            { key: "reading",   results: result.reading_results,   fields: cfg.reading,   label: sectionLabels.reading   || "Lectura" },
                            { key: "writing",   results: result.writing_results,   fields: cfg.writing,   label: sectionLabels.writing   || "Escritura" },
                            { key: "math",      results: result.math_results,      fields: cfg.math,      label: "Matemáticas" },
                        ].map(({ key, results: res, fields, label }) => {
                            if (!fields || fields.length === 0) return null;
                            const vals = fields.map(f => res?.[f.key]).filter(v => v !== null && v !== undefined && v !== "");
                            const avg = vals.length > 0 ? Math.round(vals.reduce((a, b) => a + Number(b), 0) / vals.length) : null;
                            const Icon = sectionIcon[key];
                            return (
                                <div key={key} className={`rounded-lg p-2 text-center ${avg !== null ? getScoreColor(avg) : "bg-slate-50 text-slate-400 border border-slate-100"}`}>
                                    <div className="flex items-center justify-center gap-1 mb-0.5">
                                        {Icon && <Icon className="w-3 h-3" />}
                                        <span className="text-xs font-medium">{label}</span>
                                    </div>
                                    <div className="text-xl font-bold">{avg !== null ? avg : "—"}</div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Expanded detail */}
                {expanded && (
                    <div className="px-4 pb-4 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <SectionCard
                                title={sectionLabels.cognitive || "Capacidad Cognitiva"}
                                icon={sectionIcon.cognitive}
                                gradient={sectionColor.cognitive}
                                fields={cfg.cognitive}
                                results={result.cognitive_results}
                            />
                            <SectionCard
                                title={sectionLabels.reading || "Lectura"}
                                icon={sectionIcon.reading}
                                gradient={sectionColor.reading}
                                fields={cfg.reading}
                                results={result.reading_results}
                            />
                            <SectionCard
                                title={sectionLabels.writing || "Escritura"}
                                icon={sectionIcon.writing}
                                gradient={sectionColor.writing}
                                fields={cfg.writing}
                                results={result.writing_results}
                            />
                            {cfg.math && cfg.math.length > 0 && (
                                <SectionCard
                                    title="Matemáticas"
                                    icon={sectionIcon.math}
                                    gradient={sectionColor.math}
                                    fields={cfg.math}
                                    results={result.math_results}
                                />
                            )}
                        </div>
                        {result.observations && (
                            <div className="p-3 bg-slate-50 rounded-lg text-sm text-slate-600">
                                <span className="font-medium text-slate-700 block mb-1">Observaciones:</span>
                                {result.observations}
                            </div>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

export default function EvaluaAssessments() {
    const [searchTerm, setSearchTerm]   = useState("");
    const [activeTab, setActiveTab]     = useState("all");
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [showModal, setShowModal]     = useState(false);
    const [editingResult, setEditingResult] = useState(null);
    const queryClient = useQueryClient();

    const { data: students = [] } = useQuery({
        queryKey: ['students'],
        queryFn: () => base44.entities.Student.list('-created_date'),
        initialData: [],
    });

    const { data: evaluaResults = [] } = useQuery({
        queryKey: ['evaluaResults'],
        queryFn: () => base44.entities.EvaluaResult.list('-application_date'),
        initialData: [],
    });

    // Sync EvaluaResult → Student (EvaluaResult is source of truth)
    // Uses deep merge: existing keys are preserved; only incoming non-null values overwrite.
    const syncStudentData = async (data) => {
        // Fetch current student to deep-merge (preserve all existing keys)
        const existingStudents = await base44.entities.Student.filter({ id: data.student_id });
        const existing = existingStudents?.[0] || {};

        const deepMerge = (base = {}, incoming = {}) => {
            const merged = { ...base };
            for (const [k, v] of Object.entries(incoming)) {
                if (v !== null && v !== undefined) merged[k] = v;
            }
            return merged;
        };

        const update = {
            evalua_version: data.evalua_version,
            evalua_cognitive: deepMerge(existing.evalua_cognitive, data.cognitive_results),
            evalua_reading:   deepMerge(existing.evalua_reading,   data.reading_results),
            evalua_writing:   deepMerge(existing.evalua_writing,   data.writing_results),
            evalua_math:      deepMerge(existing.evalua_math,      data.math_results),
        };
        await base44.entities.Student.update(data.student_id, update);
        queryClient.invalidateQueries({ queryKey: ['students'] });
        queryClient.invalidateQueries({ queryKey: ['student', data.student_id] });
    };

    const createMutation = useMutation({
        mutationFn: async (data) => {
            const result = await base44.entities.EvaluaResult.create(data);
            // Sync to Student entity best-effort: Student schema silently drops non-standard
            // keys (perceptual_org2, Evalúa 0 keys, etc.) so this may be partial, but
            // EvaluaResult is the source of truth and is already saved above.
            try { await syncStudentData(data); } catch (e) { console.warn('[Evalúa] Student sync error:', e); }
            return result;
        },
        onSettled: () => {
            // Always refresh the list even if Student sync fails
            queryClient.invalidateQueries({ queryKey: ['evaluaResults'] });
        },
        onSuccess: () => {
            setShowModal(false);
            setEditingResult(null);
        },
    });

    const updateMutation = useMutation({
        mutationFn: async ({ id, data }) => {
            const result = await base44.entities.EvaluaResult.update(id, data);
            try { await syncStudentData(data); } catch (e) { console.warn('[Evalúa] Student sync error:', e); }
            return result;
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['evaluaResults'] });
        },
        onSuccess: () => {
            setShowModal(false);
            setEditingResult(null);
        },
    });

    const handleSubmit = (data) => {
        if (editingResult) {
            updateMutation.mutate({ id: editingResult.id, data });
        } else {
            createMutation.mutate(data);
        }
    };

    const handleGenerateReport = async (result) => {
        const student = students.find(s => s.id === result.student_id);
        const response = await base44.functions.invoke('generateEvaluaReport', { result, student });
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `evalua_${student?.full_name}_${result.application_date}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        a.remove();
    };

    const getStudent = (id) => students.find(s => s.id === id);

    const filtered = evaluaResults.filter(r => {
        const s = getStudent(r.student_id);
        const name = (s?.full_name || "").toLowerCase();
        const course = (s?.course || "").toLowerCase();
        const matchSearch = name.includes(searchTerm.toLowerCase()) || course.includes(searchTerm.toLowerCase());
        const matchTab = activeTab === "all" || r.evalua_version === activeTab;
        return matchSearch && matchTab;
    });

    // Count per version for tabs
    const countsByVersion = evaluaResults.reduce((acc, r) => {
        acc[r.evalua_version] = (acc[r.evalua_version] || 0) + 1;
        return acc;
    }, {});

    const usedVersions = EVALUA_VERSIONS.filter(v => countsByVersion[v]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Evaluaciones Evalúa</h1>
                        <p className="text-slate-500 mt-1">Batería completa de evaluación psicopedagógica</p>
                    </div>
                    <Button
                        onClick={() => { setEditingResult(null); setShowModal(true); }}
                        className="bg-indigo-600 hover:bg-indigo-700 self-start md:self-auto"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Nueva Evaluación
                    </Button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <Card className="border-0 shadow-sm bg-white">
                        <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-indigo-600">{evaluaResults.length}</div>
                            <div className="text-xs text-slate-500 mt-1">Evaluaciones totales</div>
                        </CardContent>
                    </Card>
                    <Card className="border-0 shadow-sm bg-white">
                        <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-sky-600">{new Set(evaluaResults.map(r => r.student_id)).size}</div>
                            <div className="text-xs text-slate-500 mt-1">Estudiantes evaluados</div>
                        </CardContent>
                    </Card>
                    <Card className="border-0 shadow-sm bg-white">
                        <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-emerald-600">{usedVersions.length}</div>
                            <div className="text-xs text-slate-500 mt-1">Versiones usadas</div>
                        </CardContent>
                    </Card>
                    <Card className="border-0 shadow-sm bg-white">
                        <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-amber-600">
                                {evaluaResults.filter(r => {
                                    const d = new Date(r.application_date);
                                    const now = new Date();
                                    return d.getFullYear() === now.getFullYear();
                                }).length}
                            </div>
                            <div className="text-xs text-slate-500 mt-1">Este año</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Search */}
                <div className="relative mb-4">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <Input
                        placeholder="Buscar por nombre o curso..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 bg-white"
                    />
                </div>

                {/* Tabs by version */}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
                    <TabsList className="flex flex-wrap h-auto gap-1 bg-white/60 p-1 shadow-sm border border-slate-200 rounded-lg">
                        <TabsTrigger value="all" className="text-xs">
                            Todas <span className="ml-1 text-slate-400">({evaluaResults.length})</span>
                        </TabsTrigger>
                        {usedVersions.map(v => (
                            <TabsTrigger key={v} value={v} className="text-xs">
                                {v} <span className="ml-1 text-slate-400">({countsByVersion[v]})</span>
                            </TabsTrigger>
                        ))}
                    </TabsList>

                    <TabsContent value={activeTab} className="mt-4 space-y-3">
                        {/* Evolution panel for selected student */}
                        {selectedStudent && (
                            <Card className="shadow-lg border-0 bg-white mb-4">
                                <CardHeader className="flex flex-row items-center justify-between py-3 px-4">
                                    <CardTitle className="flex items-center gap-2 text-base">
                                        <TrendingUp className="w-4 h-4 text-indigo-500" />
                                        Evolución: {selectedStudent.full_name}
                                    </CardTitle>
                                    <Button variant="ghost" size="sm" onClick={() => setSelectedStudent(null)}>Cerrar</Button>
                                </CardHeader>
                                <CardContent>
                                    <EvaluaHistoryChart results={evaluaResults.filter(r => r.student_id === selectedStudent.id)} />
                                </CardContent>
                            </Card>
                        )}

                        {filtered.length === 0 ? (
                            <Card className="border-0 shadow-sm bg-white">
                                <CardContent className="p-12 text-center">
                                    <FileText className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                                    <p className="text-slate-400">No hay evaluaciones para mostrar</p>
                                    <Button
                                        className="mt-4 bg-indigo-600 hover:bg-indigo-700"
                                        onClick={() => { setEditingResult(null); setShowModal(true); }}
                                    >
                                        <Plus className="w-4 h-4 mr-2" /> Crear primera evaluación
                                    </Button>
                                </CardContent>
                            </Card>
                        ) : (
                            filtered.map(result => (
                                <ResultCard
                                    key={result.id}
                                    result={result}
                                    student={getStudent(result.student_id)}
                                    onEdit={(r) => { setEditingResult(r); setShowModal(true); }}
                                    onGenerateReport={handleGenerateReport}
                                />
                            ))
                        )}
                    </TabsContent>
                </Tabs>

                {showModal && (
                    <EvaluaResultModal
                        students={students}
                        result={editingResult}
                        onSubmit={handleSubmit}
                        onClose={() => { setShowModal(false); setEditingResult(null); }}
                    />
                )}
            </div>
        </div>
    );
}