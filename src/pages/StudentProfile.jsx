import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Plus, Award, Target } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import ProfileHeader from "../components/profile/ProfileHeader";
import RadarChart from "../components/dashboard/RadarChart";
import ActionPlanCard from "../components/profile/ActionPlanCard";
import AchievementTimeline from "../components/profile/AchievementTimeline";
import AchievementModal from "../components/profile/AchievementModal";
import ActionPlanModal from "../components/profile/ActionPlanModal";
import AIAnalysisPanel from "../components/student/AIAnalysisPanel";
import GapDetector from "../components/student/GapDetector";
import CapacityVsPerformanceChart from "../components/student/CapacityVsPerformanceChart";
import EvolutionChart from "../components/student/EvolutionChart";
import AlertTrafficLight from "../components/student/AlertTrafficLight";
import TaskList from "../components/tasks/TaskList";
import { Badge } from "@/components/ui/badge";
import EvaluaResultsSummary from "../components/student/EvaluaResultsSummary";

export default function StudentProfile() {
    const params = new URLSearchParams(window.location.search);
    const studentId = params.get('id');
    const [showAchievementModal, setShowAchievementModal] = useState(false);
    const [showPlanModal, setShowPlanModal] = useState(false);
    const [editingPlan, setEditingPlan] = useState(null);
    const queryClient = useQueryClient();

    const { data: student } = useQuery({
        queryKey: ['student', studentId],
        queryFn: async () => {
            const students = await base44.entities.Student.list();
            return students.find(s => s.id === studentId);
        },
        enabled: !!studentId,
        staleTime: 0,
    });

    // EvaluaResult is the source of truth for field keys that the Student entity drops
    // (perceptual_org2, Evalúa 0 unique keys, etc.)
    const { data: evaluaResults = [] } = useQuery({
        queryKey: ['evaluaResults', studentId],
        queryFn: () => base44.entities.EvaluaResult.filter({ student_id: studentId }),
        enabled: !!studentId,
        initialData: [],
    });

    const { data: plans = [] } = useQuery({
        queryKey: ['plans', studentId],
        queryFn: () => base44.entities.ActionPlan.filter({ student_id: studentId }),
        enabled: !!studentId,
        initialData: [],
    });

    const { data: achievements = [] } = useQuery({
        queryKey: ['achievements', studentId],
        queryFn: () => base44.entities.Achievement.filter({ student_id: studentId }),
        enabled: !!studentId,
        initialData: [],
    });

    const createAchievementMutation = useMutation({
        mutationFn: (data) => base44.entities.Achievement.create({ ...data, student_id: studentId }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['achievements'] });
            setShowAchievementModal(false);
        },
    });

    const createPlanMutation = useMutation({
        mutationFn: (data) => base44.entities.ActionPlan.create({ ...data, student_id: studentId }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['plans'] });
            setShowPlanModal(false);
        },
    });

    const updatePlanMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.ActionPlan.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['plans'] });
            setShowPlanModal(false);
            setEditingPlan(null);
        },
    });

    if (!student) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20 flex items-center justify-center">
                <div className="animate-pulse text-slate-400">Cargando...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <Link to={createPageUrl('Students')}>
                    <Button variant="ghost" className="mb-6 hover:bg-white/50">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Volver a Estudiantes
                    </Button>
                </Link>

                <ProfileHeader student={student} />

                <Tabs defaultValue="overview" className="mt-8">
                    <TabsList className="bg-white/80 backdrop-blur-sm p-1 shadow-sm">
                        <TabsTrigger value="overview" className="data-[state=active]:bg-indigo-500 data-[state=active]:text-white">
                            Vista General
                        </TabsTrigger>
                        <TabsTrigger value="plans" className="data-[state=active]:bg-indigo-500 data-[state=active]:text-white">
                            Planes de Acción
                        </TabsTrigger>
                        <TabsTrigger value="achievements" className="data-[state=active]:bg-indigo-500 data-[state=active]:text-white">
                            Bitácora de Logros
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="mt-6 space-y-6">
                        {/* Análisis con IA */}
                        <AIAnalysisPanel student={student} plans={plans} achievements={achievements} />

                        {/* Detección de Brechas */}
                        <GapDetector student={student} />

                        {/* Semáforo de Alerta */}
                        <AlertTrafficLight student={student} />

                        {/* Gráficos Comparativos */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                                <CardHeader>
                                    <CardTitle className="text-lg">📊 Capacidad vs. Desempeño</CardTitle>
                                    <p className="text-sm text-slate-500">Comparación Evalúa (Capacidad) vs. Notas (Desempeño)</p>
                                </CardHeader>
                                <CardContent>
                                    <CapacityVsPerformanceChart student={student} />
                                </CardContent>
                            </Card>

                            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                                <CardHeader>
                                    <CardTitle className="text-lg">📈 Evolución Académica</CardTitle>
                                    <p className="text-sm text-slate-500">Progreso entre semestres</p>
                                </CardHeader>
                                <CardContent>
                                    <EvolutionChart student={student} />
                                </CardContent>
                            </Card>
                        </div>

                        {/* Matriz de Desempeño - Gráfico de Radar */}
                        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle className="text-xl">Matriz de Desempeño</CardTitle>
                                <p className="text-sm text-slate-500">Gráfico de Araña - Fortalezas vs. Dificultades</p>
                            </CardHeader>
                            <CardContent className="h-[500px]">
                                <RadarChart students={[student]} />
                            </CardContent>
                        </Card>

                        {/* Información de Evalúa y Rendimiento */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                               <CardHeader>
                                   <CardTitle className="text-xl">Resultados Evalúa</CardTitle>
                                   <p className="text-sm text-slate-500">{student.evalua_version || 'Sin versión registrada'}</p>
                               </CardHeader>
                               <CardContent>
                                   <EvaluaResultsSummary
                                       student={student}
                                       evaluaResult={evaluaResults.find(r => r.evalua_version === student.evalua_version) || evaluaResults[0]}
                                   />
                               </CardContent>
                            </Card>

                            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                                <CardHeader>
                                    <CardTitle className="text-xl">Rendimiento Académico</CardTitle>
                                    <p className="text-sm text-slate-500">Notas por semestre</p>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {student.academic_performance && (
                                        <>
                                            <div>
                                                <h4 className="font-semibold text-slate-700 mb-2">Lenguaje</h4>
                                                <div className="space-y-2 text-sm">
                                                    <div className="flex justify-between">
                                                        <span>Semestre 1:</span>
                                                        <Badge>{student.academic_performance.language_s1 || 'N/A'}</Badge>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span>Semestre 2:</span>
                                                        <Badge>{student.academic_performance.language_s2 || 'N/A'}</Badge>
                                                    </div>
                                                    {student.academic_performance.language_observation && (
                                                        <p className="text-slate-600 mt-2">{student.academic_performance.language_observation}</p>
                                                    )}
                                                </div>
                                            </div>
                                            <div>
                                                <h4 className="font-semibold text-slate-700 mb-2">Matemáticas</h4>
                                                <div className="space-y-2 text-sm">
                                                    <div className="flex justify-between">
                                                        <span>Semestre 1:</span>
                                                        <Badge>{student.academic_performance.math_s1 || 'N/A'}</Badge>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span>Semestre 2:</span>
                                                        <Badge>{student.academic_performance.math_s2 || 'N/A'}</Badge>
                                                    </div>
                                                    {student.academic_performance.math_observation && (
                                                        <p className="text-slate-600 mt-2">{student.academic_performance.math_observation}</p>
                                                    )}
                                                </div>
                                            </div>
                                        </>
                                    )}
                                    {!student.academic_performance && (
                                        <p className="text-slate-500 text-sm">No hay datos de rendimiento registrados</p>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Dificultades y Fortalezas con Niveles */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                                <CardHeader>
                                    <CardTitle className="text-xl text-red-600">Dificultades</CardTitle>
                                    <p className="text-sm text-slate-500">Áreas que requieren intervención</p>
                                </CardHeader>
                                <CardContent>
                                    {student.difficulties && student.difficulties.length > 0 ? (
                                        <div className="space-y-3">
                                            {student.difficulties.map((difficulty, idx) => (
                                                <div key={idx} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100">
                                                    <span className="text-sm font-medium text-slate-700">{difficulty}</span>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs text-slate-500">Nivel:</span>
                                                        <Badge className="bg-red-100 text-red-700">
                                                            {student.difficulty_levels?.[difficulty] || 'N/A'}/5
                                                        </Badge>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-slate-500 text-sm">No hay dificultades registradas</p>
                                    )}
                                </CardContent>
                            </Card>

                            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                                <CardHeader>
                                    <CardTitle className="text-xl text-green-600">Fortalezas</CardTitle>
                                    <p className="text-sm text-slate-500">Talentos e intereses del estudiante</p>
                                </CardHeader>
                                <CardContent>
                                    {student.strengths && student.strengths.length > 0 ? (
                                        <div className="space-y-3">
                                            {student.strengths.map((strength, idx) => (
                                                <div key={idx} className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-100">
                                                    <span className="text-sm font-medium text-slate-700">{strength}</span>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs text-slate-500">Nivel:</span>
                                                        <Badge className="bg-green-100 text-green-700">
                                                            {student.strength_levels?.[strength] || 'N/A'}/5
                                                        </Badge>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-slate-500 text-sm">No hay fortalezas registradas</p>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Información Contextual */}
                        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle className="text-xl">Información Contextual</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <h4 className="font-semibold text-slate-700 mb-2">Dinámica Familiar</h4>
                                    <p className="text-slate-600 text-sm leading-relaxed">
                                        {student.family_context || 'No registrado'}
                                    </p>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-slate-700 mb-2">Diagnóstico</h4>
                                    <p className="text-slate-600 text-sm leading-relaxed">
                                        {student.diagnosis || 'No registrado'}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="plans" className="mt-6 space-y-6">
                        <div className="flex justify-end">
                            <Button
                                onClick={() => {
                                    setEditingPlan(null);
                                    setShowPlanModal(true);
                                }}
                                className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white shadow-lg"
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                Nuevo Plan de Acción
                            </Button>
                        </div>

                        {plans.length === 0 ? (
                            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                                <CardContent className="py-16 text-center">
                                    <Target className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                                    <p className="text-slate-500">No hay planes de acción registrados</p>
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="space-y-6">
                                {plans.map((plan) => (
                                    <div key={plan.id} className="space-y-4">
                                        <ActionPlanCard
                                            plan={plan}
                                            onEdit={(p) => {
                                                setEditingPlan(p);
                                                setShowPlanModal(true);
                                            }}
                                        />
                                        <TaskList actionPlanId={plan.id} />
                                    </div>
                                ))}
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="achievements" className="mt-6">
                        <div className="flex justify-end mb-6">
                            <Button
                                onClick={() => setShowAchievementModal(true)}
                                className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white shadow-lg"
                            >
                                <Award className="w-4 h-4 mr-2" />
                                Registrar Logro
                            </Button>
                        </div>

                        <AchievementTimeline achievements={achievements} />
                    </TabsContent>
                </Tabs>

                <AchievementModal
                    isOpen={showAchievementModal}
                    onClose={() => setShowAchievementModal(false)}
                    onSubmit={(data) => createAchievementMutation.mutate(data)}
                    isLoading={createAchievementMutation.isPending}
                    studentStrengths={student.strengths || []}
                />

                <ActionPlanModal
                    isOpen={showPlanModal}
                    onClose={() => {
                        setShowPlanModal(false);
                        setEditingPlan(null);
                    }}
                    onSubmit={(data) => {
                        if (editingPlan) {
                            updatePlanMutation.mutate({ id: editingPlan.id, data });
                        } else {
                            createPlanMutation.mutate(data);
                        }
                    }}
                    plan={editingPlan}
                    isLoading={createPlanMutation.isPending || updatePlanMutation.isPending}
                    studentDifficulties={student.difficulties || []}
                />
            </div>
        </div>
    );
}