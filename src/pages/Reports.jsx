import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Download, FileText, CalendarIcon, Filter } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import AcademicPerformanceChart from "../components/reports/AcademicPerformanceChart";
import PlanProgressChart from "../components/reports/PlanProgressChart";
import DifficultiesDistributionChart from "../components/reports/DifficultiesDistributionChart";
import StrengthsDistributionChart from "../components/reports/StrengthsDistributionChart";
import CourseComparisonChart from "../components/reports/CourseComparisonChart";

export default function Reports() {
    const [filters, setFilters] = useState({
        course: "all",
        status: "all",
        planStatus: "all",
        startDate: null,
        endDate: null,
    });

    const { data: students = [] } = useQuery({
        queryKey: ['students'],
        queryFn: () => base44.entities.Student.list('-created_date'),
        initialData: [],
    });

    const { data: plans = [] } = useQuery({
        queryKey: ['actionPlans'],
        queryFn: () => base44.entities.ActionPlan.list('-created_date'),
        initialData: [],
    });

    const filteredStudents = students.filter(student => {
        if (filters.course !== "all" && student.course !== filters.course) return false;
        if (filters.status !== "all" && student.status !== filters.status) return false;
        if (filters.startDate) {
            const studentDate = new Date(student.created_date);
            if (studentDate < new Date(filters.startDate)) return false;
        }
        if (filters.endDate) {
            const studentDate = new Date(student.created_date);
            if (studentDate > new Date(filters.endDate)) return false;
        }
        return true;
    });

    const filteredPlans = plans.filter(plan => {
        if (filters.planStatus !== "all" && plan.status !== filters.planStatus) return false;
        return true;
    });

    const uniqueCourses = [...new Set(students.map(s => s.course))].filter(Boolean);

    const handleExportPDF = async () => {
        const response = await base44.functions.invoke('generateReportPDF', {
            students: filteredStudents,
            plans: filteredPlans,
            filters,
        });
        
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `reporte_${format(new Date(), 'yyyy-MM-dd')}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        a.remove();
    };

    const handleExportCSV = () => {
        let csv = "Nombre,Curso,Edad,Estado,Promedio Académico,Planes Activos\n";
        
        filteredStudents.forEach(student => {
            const studentPlans = plans.filter(p => p.student_id === student.id);
            const activePlans = studentPlans.filter(p => p.status === 'in_progress').length;
            
            let avgScore = 'N/A';
            if (student.academic_performance) {
                const scores = [
                    student.academic_performance.language_s1,
                    student.academic_performance.language_s2,
                    student.academic_performance.math_s1,
                    student.academic_performance.math_s2
                ].filter(s => s != null);
                if (scores.length > 0) {
                    avgScore = (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1);
                }
            }
            
            csv += `"${student.full_name}","${student.course}","${student.age || 'N/A'}","${student.status}","${avgScore}","${activePlans}"\n`;
        });

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `reporte_estudiantes_${format(new Date(), 'yyyy-MM-dd')}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        a.remove();
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">Reportes Avanzados</h1>
                    <p className="text-slate-600">Analiza y exporta datos del sistema</p>
                </div>

                {/* Filtros */}
                <Card className="mb-8 shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Filter className="w-5 h-5" />
                            Filtros de Reporte
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Curso</label>
                                <Select
                                    value={filters.course}
                                    onValueChange={(value) => setFilters({ ...filters, course: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Todos</SelectItem>
                                        {uniqueCourses.map(course => (
                                            <SelectItem key={course} value={course}>{course}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Estado Estudiante</label>
                                <Select
                                    value={filters.status}
                                    onValueChange={(value) => setFilters({ ...filters, status: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Todos</SelectItem>
                                        <SelectItem value="active">Activo</SelectItem>
                                        <SelectItem value="inactive">Inactivo</SelectItem>
                                        <SelectItem value="graduated">Graduado</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Estado Plan</label>
                                <Select
                                    value={filters.planStatus}
                                    onValueChange={(value) => setFilters({ ...filters, planStatus: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Todos</SelectItem>
                                        <SelectItem value="pending">Pendiente</SelectItem>
                                        <SelectItem value="in_progress">En Progreso</SelectItem>
                                        <SelectItem value="achieved">Logrado</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Fecha Inicio</label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" className="w-full justify-start">
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {filters.startDate ? format(new Date(filters.startDate), "P", { locale: es }) : "Seleccionar"}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar
                                            mode="single"
                                            selected={filters.startDate ? new Date(filters.startDate) : undefined}
                                            onSelect={(date) => setFilters({ ...filters, startDate: date ? format(date, 'yyyy-MM-dd') : null })}
                                            locale={es}
                                        />
                                    </PopoverContent>
                                </Popover>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Fecha Fin</label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" className="w-full justify-start">
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {filters.endDate ? format(new Date(filters.endDate), "P", { locale: es }) : "Seleccionar"}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar
                                            mode="single"
                                            selected={filters.endDate ? new Date(filters.endDate) : undefined}
                                            onSelect={(date) => setFilters({ ...filters, endDate: date ? format(date, 'yyyy-MM-dd') : null })}
                                            locale={es}
                                        />
                                    </PopoverContent>
                                </Popover>
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                            <Button onClick={handleExportPDF} className="bg-red-600 hover:bg-red-700">
                                <FileText className="w-4 h-4 mr-2" />
                                Exportar PDF
                            </Button>
                            <Button onClick={handleExportCSV} className="bg-green-600 hover:bg-green-700">
                                <Download className="w-4 h-4 mr-2" />
                                Exportar CSV
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Resumen */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                        <CardContent className="pt-6">
                            <div className="text-2xl font-bold text-indigo-600">{filteredStudents.length}</div>
                            <div className="text-sm text-slate-600">Estudiantes</div>
                        </CardContent>
                    </Card>
                    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                        <CardContent className="pt-6">
                            <div className="text-2xl font-bold text-emerald-600">{filteredPlans.length}</div>
                            <div className="text-sm text-slate-600">Planes de Acción</div>
                        </CardContent>
                    </Card>
                    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                        <CardContent className="pt-6">
                            <div className="text-2xl font-bold text-blue-600">
                                {filteredPlans.filter(p => p.status === 'in_progress').length}
                            </div>
                            <div className="text-sm text-slate-600">Planes Activos</div>
                        </CardContent>
                    </Card>
                    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                        <CardContent className="pt-6">
                            <div className="text-2xl font-bold text-purple-600">
                                {filteredPlans.filter(p => p.status === 'achieved').length}
                            </div>
                            <div className="text-sm text-slate-600">Planes Logrados</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Visualizaciones */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                    <AcademicPerformanceChart students={filteredStudents} />
                    <PlanProgressChart plans={filteredPlans} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                    <DifficultiesDistributionChart students={filteredStudents} />
                    <StrengthsDistributionChart students={filteredStudents} />
                </div>

                <CourseComparisonChart students={filteredStudents} />
            </div>
        </div>
    );
}