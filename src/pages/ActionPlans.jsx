import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Filter, Calendar, Target, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import ActionPlanModal from "../components/plans/ActionPlanModal";

export default function ActionPlans() {
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [showModal, setShowModal] = useState(false);
    const [editingPlan, setEditingPlan] = useState(null);
    const queryClient = useQueryClient();

    const { data: plans = [], isLoading: plansLoading } = useQuery({
        queryKey: ['actionPlans'],
        queryFn: () => base44.entities.ActionPlan.list('-created_date'),
        initialData: []
    });

    const { data: students = [] } = useQuery({
        queryKey: ['students'],
        queryFn: () => base44.entities.Student.list(),
        initialData: []
    });

    const createPlanMutation = useMutation({
        mutationFn: (data) => base44.entities.ActionPlan.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['actionPlans']);
            setShowModal(false);
            setEditingPlan(null);
        }
    });

    const updatePlanMutation = useMutation({
        mutationFn: ({ id, data }) => base44.entities.ActionPlan.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['actionPlans']);
            setShowModal(false);
            setEditingPlan(null);
        }
    });

    const handleSubmit = (planData) => {
        if (editingPlan) {
            updatePlanMutation.mutate({ id: editingPlan.id, data: planData });
        } else {
            createPlanMutation.mutate(planData);
        }
    };

    const getStudentName = (studentId) => {
        const student = students.find(s => s.id === studentId);
        return student?.full_name || "Sin asignar";
    };

    const filteredPlans = plans.filter(plan => {
        const matchesSearch = plan.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            getStudentName(plan.student_id).toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === "all" || plan.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const getStatusBadge = (status) => {
        const variants = {
            pending: { label: "Pendiente", className: "bg-slate-100 text-slate-700" },
            in_progress: { label: "En Curso", className: "bg-blue-100 text-blue-700" },
            completed: { label: "Completado", className: "bg-green-100 text-green-700" }
        };
        const config = variants[status] || variants.pending;
        return <Badge className={config.className}>{config.label}</Badge>;
    };

    const formatDate = (dateString) => {
        if (!dateString) return "No definida";
        return new Date(dateString).toLocaleDateString('es-CL', { 
            day: '2-digit', 
            month: '2-digit', 
            year: 'numeric' 
        });
    };

    if (plansLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                    <p className="mt-4 text-slate-600">Cargando planes...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-8">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Planes de Acción</h1>
                        <p className="text-slate-600 mt-1">Gestiona los planes de intervención de los estudiantes</p>
                    </div>
                    <Button 
                        onClick={() => {
                            setEditingPlan(null);
                            setShowModal(true);
                        }}
                        className="bg-indigo-600 hover:bg-indigo-700"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Nuevo Plan
                    </Button>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <Input
                            placeholder="Buscar por título o estudiante..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-full sm:w-48">
                            <Filter className="w-4 h-4 mr-2" />
                            <SelectValue placeholder="Estado" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos los estados</SelectItem>
                            <SelectItem value="pending">Pendientes</SelectItem>
                            <SelectItem value="in_progress">En Curso</SelectItem>
                            <SelectItem value="completed">Completados</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {filteredPlans.length === 0 ? (
                <Card className="text-center py-12">
                    <CardContent>
                        <Target className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-slate-900 mb-2">
                            {plans.length === 0 ? "No hay planes de acción" : "No se encontraron resultados"}
                        </h3>
                        <p className="text-slate-600 mb-6">
                            {plans.length === 0 
                                ? "Comienza creando un nuevo plan de intervención"
                                : "Intenta ajustar los filtros de búsqueda"
                            }
                        </p>
                        {plans.length === 0 && (
                            <Button 
                                onClick={() => setShowModal(true)}
                                className="bg-indigo-600 hover:bg-indigo-700"
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                Crear Primer Plan
                            </Button>
                        )}
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {filteredPlans.map(plan => (
                        <Card key={plan.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                            <CardHeader>
                                <div className="flex justify-between items-start mb-2">
                                    <CardTitle className="text-lg">{plan.title}</CardTitle>
                                    {getStatusBadge(plan.status)}
                                </div>
                                <Link 
                                    to={createPageUrl(`StudentProfile?id=${plan.student_id}`)}
                                    className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                                >
                                    {getStudentName(plan.student_id)}
                                </Link>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-slate-600 mb-4 line-clamp-2">
                                    {plan.description || "Sin descripción"}
                                </p>
                                
                                {plan.target_area && (
                                    <div className="flex items-center gap-2 mb-2">
                                        <Target className="w-4 h-4 text-slate-400" />
                                        <span className="text-sm text-slate-700">{plan.target_area}</span>
                                    </div>
                                )}

                                <div className="flex items-center justify-between text-sm text-slate-500 mt-4 pt-4 border-t">
                                    <div className="flex items-center gap-1">
                                        <Calendar className="w-4 h-4" />
                                        <span>{formatDate(plan.start_date)} - {formatDate(plan.due_date)}</span>
                                    </div>
                                </div>

                                {plan.progress !== undefined && (
                                    <div className="mt-3">
                                        <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
                                            <span>Progreso</span>
                                            <span className="font-medium">{plan.progress}%</span>
                                        </div>
                                        <div className="w-full bg-slate-200 rounded-full h-2">
                                            <div 
                                                className="bg-indigo-600 h-2 rounded-full transition-all"
                                                style={{ width: `${plan.progress}%` }}
                                            />
                                        </div>
                                    </div>
                                )}

                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="w-full mt-4"
                                    onClick={() => {
                                        setEditingPlan(plan);
                                        setShowModal(true);
                                    }}
                                >
                                    Editar Plan
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {showModal && (
                <ActionPlanModal
                    plan={editingPlan}
                    students={students}
                    onClose={() => {
                        setShowModal(false);
                        setEditingPlan(null);
                    }}
                    onSubmit={handleSubmit}
                />
            )}
        </div>
    );
}