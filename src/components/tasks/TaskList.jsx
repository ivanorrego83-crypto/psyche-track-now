import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Calendar, User, Edit2, Trash2, CheckCircle2, Clock } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import TaskModal from "./TaskModal";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const priorityColors = {
    low: "bg-blue-100 text-blue-800",
    medium: "bg-yellow-100 text-yellow-800",
    high: "bg-red-100 text-red-800",
};

const statusConfig = {
    pending: { label: "Pendiente", color: "text-slate-500", icon: Clock },
    in_progress: { label: "En Progreso", color: "text-blue-500", icon: Clock },
    completed: { label: "Completada", color: "text-green-600", icon: CheckCircle2 },
};

const assignedToLabels = {
    educator: "Educador",
    student: "Estudiante",
    both: "Ambos",
};

export default function TaskList({ actionPlanId }) {
    const [showModal, setShowModal] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const queryClient = useQueryClient();

    const { data: tasks = [], isLoading } = useQuery({
        queryKey: ['tasks', actionPlanId],
        queryFn: () => base44.entities.Task.filter({ action_plan_id: actionPlanId }, '-created_date'),
    });

    const createTaskMutation = useMutation({
        mutationFn: (taskData) => base44.entities.Task.create(taskData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks', actionPlanId] });
            updateActionPlanProgress();
            setShowModal(false);
            setEditingTask(null);
        },
    });

    const updateTaskMutation = useMutation({
        mutationFn: ({ id, taskData }) => base44.entities.Task.update(id, taskData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks', actionPlanId] });
            updateActionPlanProgress();
            setShowModal(false);
            setEditingTask(null);
        },
    });

    const deleteTaskMutation = useMutation({
        mutationFn: (id) => base44.entities.Task.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks', actionPlanId] });
            updateActionPlanProgress();
        },
    });

    const updateActionPlanProgress = async () => {
        const allTasks = await base44.entities.Task.filter({ action_plan_id: actionPlanId });
        if (allTasks.length > 0) {
            const completedTasks = allTasks.filter(t => t.status === 'completed').length;
            const progress = Math.round((completedTasks / allTasks.length) * 100);
            await base44.entities.ActionPlan.update(actionPlanId, { progress });
        }
        queryClient.invalidateQueries({ queryKey: ['actionPlans'] });
    };

    const handleSubmit = (taskData) => {
        if (editingTask) {
            updateTaskMutation.mutate({ id: editingTask.id, taskData });
        } else {
            createTaskMutation.mutate(taskData);
        }
    };

    const handleToggleComplete = (task) => {
        const newStatus = task.status === 'completed' ? 'in_progress' : 'completed';
        const updateData = {
            ...task,
            status: newStatus,
            completed_date: newStatus === 'completed' ? new Date().toISOString() : null,
        };
        updateTaskMutation.mutate({ id: task.id, taskData: updateData });
    };

    const handleEdit = (task) => {
        setEditingTask(task);
        setShowModal(true);
    };

    const handleDelete = (taskId) => {
        if (confirm('¿Estás seguro de eliminar esta tarea?')) {
            deleteTaskMutation.mutate(taskId);
        }
    };

    const completedCount = tasks.filter(t => t.status === 'completed').length;
    const progressPercent = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

    if (isLoading) {
        return <div className="text-center py-4 text-slate-500">Cargando tareas...</div>;
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="text-lg">Tareas del Plan</CardTitle>
                        <p className="text-sm text-slate-500 mt-1">
                            {completedCount} de {tasks.length} completadas ({progressPercent}%)
                        </p>
                    </div>
                    <Button
                        onClick={() => {
                            setEditingTask(null);
                            setShowModal(true);
                        }}
                        size="sm"
                        className="bg-indigo-600 hover:bg-indigo-700"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Nueva Tarea
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                {tasks.length === 0 ? (
                    <div className="text-center py-8 text-slate-400">
                        <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No hay tareas asignadas aún</p>
                        <p className="text-sm mt-1">Crea tareas para desglosar este plan de acción</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {tasks.map((task) => {
                            const StatusIcon = statusConfig[task.status].icon;
                            const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'completed';

                            return (
                                <div
                                    key={task.id}
                                    className={`p-4 border rounded-lg hover:bg-slate-50 transition-all ${
                                        task.status === 'completed' ? 'bg-slate-50/50 opacity-75' : 'bg-white'
                                    }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <Checkbox
                                            checked={task.status === 'completed'}
                                            onCheckedChange={() => handleToggleComplete(task)}
                                            className="mt-1"
                                        />
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex-1">
                                                    <h4 className={`font-medium ${task.status === 'completed' ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                                                        {task.title}
                                                    </h4>
                                                    {task.description && (
                                                        <p className="text-sm text-slate-600 mt-1">{task.description}</p>
                                                    )}
                                                </div>
                                                <div className="flex gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8"
                                                        onClick={() => handleEdit(task)}
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-red-500 hover:text-red-700"
                                                        onClick={() => handleDelete(task.id)}
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2 mt-3">
                                                <Badge className={priorityColors[task.priority]}>
                                                    {task.priority === 'high' ? 'Alta' : task.priority === 'medium' ? 'Media' : 'Baja'}
                                                </Badge>
                                                <Badge variant="outline" className="flex items-center gap-1">
                                                    <User className="w-3 h-3" />
                                                    {assignedToLabels[task.assigned_to]}
                                                </Badge>
                                                <Badge variant="outline" className={`flex items-center gap-1 ${statusConfig[task.status].color}`}>
                                                    <StatusIcon className="w-3 h-3" />
                                                    {statusConfig[task.status].label}
                                                </Badge>
                                                {task.due_date && (
                                                    <Badge 
                                                        variant="outline" 
                                                        className={`flex items-center gap-1 ${isOverdue ? 'text-red-600 border-red-300' : ''}`}
                                                    >
                                                        <Calendar className="w-3 h-3" />
                                                        {format(new Date(task.due_date), "d 'de' MMM", { locale: es })}
                                                        {isOverdue && ' (Vencida)'}
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </CardContent>

            <TaskModal
                open={showModal}
                onClose={() => {
                    setShowModal(false);
                    setEditingTask(null);
                }}
                onSubmit={handleSubmit}
                task={editingTask}
                actionPlanId={actionPlanId}
            />
        </Card>
    );
}