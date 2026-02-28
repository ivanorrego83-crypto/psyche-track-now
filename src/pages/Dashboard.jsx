import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Target, TrendingUp, Award } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import StatsCard from "../components/dashboard/StatsCard";
import RadarChart from "../components/dashboard/RadarChart";
import HeatmapChart from "../components/dashboard/HeatmapChart";
import ProgressOverview from "../components/dashboard/ProgressOverview";

export default function Dashboard() {
    const { data: students = [] } = useQuery({
        queryKey: ['students'],
        queryFn: () => base44.entities.Student.filter({ status: 'active' }),
        initialData: [],
    });

    const { data: plans = [] } = useQuery({
        queryKey: ['plans'],
        queryFn: () => base44.entities.ActionPlan.list(),
        initialData: [],
    });

    const { data: achievements = [] } = useQuery({
        queryKey: ['achievements'],
        queryFn: () => base44.entities.Achievement.list('-created_date', 50),
        initialData: [],
    });

    const activeStudents = students.filter(s => s.status === 'active').length;
    const activePlans = plans.filter(p => p.status === 'in_progress').length;
    const achievedPlans = plans.filter(p => p.status === 'achieved').length;
    const recentAchievements = achievements.slice(0, 5);

    const avgProgress = plans.length > 0
        ? Math.round(plans.reduce((sum, p) => sum + (p.progress || 0), 0) / plans.length)
        : 0;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-slate-900 mb-2 tracking-tight">
                        PsycheTrack
                    </h1>
                    <p className="text-slate-600 text-lg">
                        Panel de Control · Gestión Psicopedagógica
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <StatsCard
                        title="Estudiantes Activos"
                        value={activeStudents}
                        icon={Users}
                        gradient="from-indigo-500 to-indigo-600"
                        linkTo="Students"
                    />
                    <StatsCard
                        title="Planes en Curso"
                        value={activePlans}
                        icon={Target}
                        gradient="from-emerald-500 to-emerald-600"
                    />
                    <StatsCard
                        title="Objetivos Logrados"
                        value={achievedPlans}
                        icon={Award}
                        gradient="from-purple-500 to-purple-600"
                    />
                    <StatsCard
                        title="Progreso Promedio"
                        value={`${avgProgress}%`}
                        icon={TrendingUp}
                        gradient="from-amber-500 to-amber-600"
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                    <div className="lg:col-span-2">
                        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                            <CardHeader className="border-b border-slate-100 pb-4">
                                <CardTitle className="text-xl font-semibold text-slate-900">
                                    Áreas de Intervención (Heatmap)
                                </CardTitle>
                                <p className="text-sm text-slate-500 mt-1">
                                    Dificultades más recurrentes en tu grupo
                                </p>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <HeatmapChart students={students} />
                            </CardContent>
                        </Card>
                    </div>

                    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                        <CardHeader className="border-b border-slate-100 pb-4">
                            <CardTitle className="text-xl font-semibold text-slate-900">
                                Avance de Planes
                            </CardTitle>
                            <p className="text-sm text-slate-500 mt-1">
                                Estado general de objetivos
                            </p>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <ProgressOverview plans={plans} />
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                        <CardHeader className="border-b border-slate-100 pb-4">
                            <CardTitle className="text-xl font-semibold text-slate-900">
                                Logros Recientes
                            </CardTitle>
                            <p className="text-sm text-slate-500 mt-1">
                                Últimos avances registrados
                            </p>
                        </CardHeader>
                        <CardContent className="pt-6">
                            {recentAchievements.length === 0 ? (
                                <div className="text-center py-8 text-slate-400">
                                    <Award className="w-12 h-12 mx-auto mb-3 opacity-30" />
                                    <p>No hay logros registrados aún</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {recentAchievements.map((achievement) => {
                                        const student = students.find(s => s.id === achievement.student_id);
                                        return (
                                            <div
                                                key={achievement.id}
                                                className="p-4 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 hover:shadow-md transition-all"
                                            >
                                                <div className="flex items-start gap-3">
                                                    <Award className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                                                    <div className="flex-1 min-w-0">
                                                        <p className="font-medium text-slate-900 mb-1">
                                                            {student?.full_name || 'Estudiante'}
                                                        </p>
                                                        <p className="text-sm text-slate-700">
                                                            {achievement.description}
                                                        </p>
                                                        <p className="text-xs text-slate-500 mt-2">
                                                            {new Date(achievement.created_date).toLocaleDateString('es-ES', {
                                                                day: 'numeric',
                                                                month: 'long',
                                                                year: 'numeric'
                                                            })}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                        <CardHeader className="border-b border-slate-100 pb-4">
                            <CardTitle className="text-xl font-semibold text-slate-900">
                                Acciones Rápidas
                            </CardTitle>
                            <p className="text-sm text-slate-500 mt-1">
                                Tareas frecuentes
                            </p>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <div className="space-y-3">
                                <Link to={createPageUrl('Students')}>
                                    <button className="w-full p-4 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 text-white font-medium hover:shadow-lg transition-all text-left">
                                        <Users className="w-5 h-5 inline mr-3" />
                                        Ver Todos los Estudiantes
                                    </button>
                                </Link>
                                <Link to={createPageUrl('Students')}>
                                    <button className="w-full p-4 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-medium hover:shadow-lg transition-all text-left">
                                        <Target className="w-5 h-5 inline mr-3" />
                                        Crear Plan de Acción
                                    </button>
                                </Link>
                                <Link to={createPageUrl('Students')}>
                                    <button className="w-full p-4 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 text-white font-medium hover:shadow-lg transition-all text-left">
                                        <Award className="w-5 h-5 inline mr-3" />
                                        Registrar Logro
                                    </button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}