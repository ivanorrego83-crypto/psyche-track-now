import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Trash2 } from "lucide-react";
import StudentCard from "../components/students/StudentCard";
import StudentModal from "../components/students/StudentModal";
import { motion, AnimatePresence } from "framer-motion";
import { createPageUrl } from "@/utils";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

export default function Students() {
    const [showModal, setShowModal] = useState(false);
    const [editingStudent, setEditingStudent] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [deletingStudent, setDeletingStudent] = useState(null);
    const queryClient = useQueryClient();

    const { data: students = [], isLoading, refetch } = useQuery({
        queryKey: ['students'],
        queryFn: () => base44.entities.Student.list('-created_date'),
        initialData: [],
    });

    // Sincroniza datos Evalúa del estudiante hacia EvaluaResult
    // IMPORTANT: EvaluaResult is the source of truth — only runs for NEW students (no existing EvaluaResult).
    // For existing students, StudentModal.handleSubmit already syncs EvaluaResult directly before calling onSubmit.
    const syncEvaluaResult = async (studentId, data, isNew = false) => {
        if (!data.evalua_version) return;

        const existing = await base44.entities.EvaluaResult.filter({ student_id: studentId });

        if (!isNew && existing?.length > 0) {
            // Existing student: EvaluaResult was already updated by StudentModal — don't overwrite
            queryClient.invalidateQueries({ queryKey: ['evaluaResults'] });
            return;
        }

        const hasEvalua = (
            (data.evalua_cognitive && Object.values(data.evalua_cognitive).some(v => v != null && v !== '')) ||
            (data.evalua_reading && Object.values(data.evalua_reading).some(v => v != null && v !== '')) ||
            (data.evalua_writing && Object.values(data.evalua_writing).some(v => v != null && v !== '')) ||
            (data.evalua_math && Object.values(data.evalua_math).some(v => v != null && v !== ''))
        );
        if (!hasEvalua) return;

        const existingRecord = existing?.length > 0 ? existing[0] : null;
        // Deep merge: preserve all existing keys, only overwrite with non-null incoming values
        const deepMerge = (base = {}, incoming = {}) => {
            const merged = { ...base };
            for (const [k, v] of Object.entries(incoming)) {
                if (v !== null && v !== undefined) merged[k] = v;
            }
            return merged;
        };
        const resultData = {
            student_id: studentId,
            evalua_version: data.evalua_version,
            application_date: existingRecord?.application_date || new Date().toISOString().split('T')[0],
            cognitive_results: deepMerge(existingRecord?.cognitive_results, data.evalua_cognitive),
            reading_results:   deepMerge(existingRecord?.reading_results,   data.evalua_reading),
            writing_results:   deepMerge(existingRecord?.writing_results,   data.evalua_writing),
            math_results:      deepMerge(existingRecord?.math_results,      data.evalua_math),
        };

        if (existingRecord) {
            await base44.entities.EvaluaResult.update(existingRecord.id, resultData);
        } else {
            await base44.entities.EvaluaResult.create(resultData);
        }
        queryClient.invalidateQueries({ queryKey: ['evaluaResults'] });
    };

    const createMutation = useMutation({
        mutationFn: async (data) => {
            const student = await base44.entities.Student.create(data);
            await syncEvaluaResult(student.id, data, true); // isNew = true
            return student;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['students'] });
            setShowModal(false);
            setEditingStudent(null);
        },
    });

    const updateMutation = useMutation({
        mutationFn: async ({ id, data, photoWasDeleted }) => {
            if (photoWasDeleted) {
                await base44.functions.invoke('deleteStudentPhoto', { student_id: id });
            }
            const updateData = { ...data };
            if (photoWasDeleted) {
                delete updateData.photo_url;
            } else {
                updateData.photo_url = data.photo_url || null;
            }
            await base44.entities.Student.update(id, updateData);
            await syncEvaluaResult(id, data, false); // EvaluaResult already synced by StudentModal
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['students'] });
            setShowModal(false);
            setEditingStudent(null);
        },
    });

    const handleSubmit = (data) => {
        if (editingStudent) {
            const photoWasDeleted = !!editingStudent.photo_url && !data.photo_url;
            updateMutation.mutate({ id: editingStudent.id, data, photoWasDeleted });
        } else {
            createMutation.mutate(data);
        }
    };

    const deleteMutation = useMutation({
        mutationFn: (id) => base44.entities.Student.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['students'] });
            setDeletingStudent(null);
        },
    });

    const handleEdit = (student) => {
        setEditingStudent(student);
        setShowModal(true);
    };

    const handleDeleteRequest = (student) => {
        setDeletingStudent(student);
    };

    const handleConfirmDelete = () => {
        if (deletingStudent) {
            deleteMutation.mutate(deletingStudent.id);
        }
    };

    const filteredStudents = students.filter(student =>
        student.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.course?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                    <div>
                        <h1 className="text-4xl font-bold text-slate-900 tracking-tight">
                            Estudiantes
                        </h1>
                        <p className="text-slate-600 mt-1">
                            Expediente integral de cada perfil
                        </p>
                    </div>
                    <Button
                        onClick={() => {
                            setEditingStudent(null);
                            setShowModal(true);
                        }}
                        className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all"
                    >
                        <Plus className="w-5 h-5 mr-2" />
                        Nuevo Estudiante
                    </Button>
                </div>

                <div className="mb-6">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <Input
                            placeholder="Buscar por nombre o curso..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-12 py-6 bg-white/80 backdrop-blur-sm border-slate-200 focus:border-indigo-300 shadow-sm"
                        />
                    </div>
                </div>

                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div key={i} className="h-64 bg-white/50 rounded-2xl animate-pulse" />
                        ))}
                    </div>
                ) : filteredStudents.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="w-20 h-20 bg-slate-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                            <Search className="w-10 h-10 text-slate-300" />
                        </div>
                        <p className="text-slate-500 text-lg">
                            {searchQuery ? 'No se encontraron estudiantes' : 'No hay estudiantes registrados'}
                        </p>
                    </div>
                ) : (
                    <motion.div
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
                    >
                        <AnimatePresence>
                            {filteredStudents.map((student) => (
                                <StudentCard
                                    key={student.id}
                                    student={student}
                                    onEdit={handleEdit}
                                    onDelete={handleDeleteRequest}
                                />
                            ))}
                        </AnimatePresence>
                    </motion.div>
                )}

                <AlertDialog open={!!deletingStudent} onOpenChange={(open) => !open && setDeletingStudent(null)}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>¿Eliminar estudiante?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta acción eliminará permanentemente a <strong>{deletingStudent?.full_name}</strong> y todos sus datos. No se puede deshacer.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                                onClick={handleConfirmDelete}
                                className="bg-red-600 hover:bg-red-700 text-white"
                                disabled={deleteMutation.isPending}
                            >
                                {deleteMutation.isPending ? 'Eliminando...' : 'Eliminar'}
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

                <StudentModal
                    isOpen={showModal}
                    onClose={() => {
                        setShowModal(false);
                        setEditingStudent(null);
                    }}
                    onSubmit={handleSubmit}
                    student={editingStudent}
                    isLoading={createMutation.isPending || updateMutation.isPending}
                    onRefetch={refetch}
                />
            </div>
        </div>
    );
}