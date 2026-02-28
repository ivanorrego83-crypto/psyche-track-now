import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { X, Upload, Calendar as CalendarIcon, CheckCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { format, differenceInYears, differenceInMonths, differenceInDays } from "date-fns";
import { es } from "date-fns/locale";
import SkillSelector from "./SkillSelector";
import EvaluaDataForm from "../student/EvaluaDataForm";

const mergeNonNull = (base = {}, incoming = {}) => {
    const merged = { ...(base || {}) };
    for (const [k, v] of Object.entries(incoming || {})) {
        if (v !== null && v !== undefined) merged[k] = v;
    }
    return merged;
};

const filterNonNull = (obj = {}) => {
    const result = {};
    for (const [k, v] of Object.entries(obj || {})) {
        if (v !== null && v !== undefined) result[k] = v;
    }
    return result;
};

export default function StudentModal({ isOpen, onClose, onSubmit, student, isLoading, onRefetch }) {
    const [courseLetter, setCourseLetter] = useState('');
    const [evaluaLoaded, setEvaluaLoaded] = useState(false);

    // Extraer nivel y letra del curso guardado
    const parseCourse = (courseValue) => {
        if (!courseValue) return { level: '', letter: '' };
        const match = courseValue.match(/^(.+?)\s([A-Z])$/);
        if (match) return { level: match[1], letter: match[2] };
        return { level: courseValue, letter: '' };
    };

    const [formData, setFormData] = useState({
        full_name: '',
        course: '',
        birth_date: '',
        age: '',
        photo_url: '',
        family_context: '',
        diagnosis: '',
        difficulties: [],
        difficulty_levels: {},
        strengths: [],
        strength_levels: {},
        status: 'active',
        evalua_version: '',
        evalua_cognitive: {},
        evalua_reading: {},
        evalua_writing: {},
        evalua_math: {},
        academic_performance: {},
    });

    // Calcular edad detallada automáticamente cuando cambia la fecha de nacimiento
    const calculateDetailedAge = (birthDate) => {
        if (!birthDate) return '';
        
        const today = new Date();
        const birth = new Date(birthDate);
        
        // Calcular años completos
        const years = differenceInYears(today, birth);
        
        // Calcular meses después de restar los años
        const afterYears = new Date(birth);
        afterYears.setFullYear(birth.getFullYear() + years);
        const months = differenceInMonths(today, afterYears);
        
        // Calcular días después de restar años y meses
        const afterMonths = new Date(afterYears);
        afterMonths.setMonth(afterMonths.getMonth() + months);
        const days = differenceInDays(today, afterMonths);
        
        return `${years} años, ${months} meses y ${days} días`;
    };

    // Actualizar edad cuando cambia birth_date
    useEffect(() => {
        if (formData.birth_date) {
            const detailedAge = calculateDetailedAge(formData.birth_date);
            setFormData(prev => ({ ...prev, age: detailedAge }));
        } else {
            setFormData(prev => ({ ...prev, age: '' }));
        }
    }, [formData.birth_date]);
    const [uploading, setUploading] = useState(false);
    const [photoMessage, setPhotoMessage] = useState('');

    useEffect(() => {
        if (!isOpen) {
            setEvaluaLoaded(false);
            return;
        }
        if (student) {
            const { level, letter } = parseCourse(student.course);
            setCourseLetter(letter);

            // Load EvaluaResult to get the full cognitive data (incl. perceptual_org2, etc.)
            base44.entities.EvaluaResult.filter({ student_id: student.id }).then(results => {
                const matchingResult = results?.find(r => r.evalua_version === student.evalua_version) || results?.[0];
                setFormData({
                    full_name: student.full_name || '',
                    course: level || '',
                    birth_date: student.birth_date || '',
                    age: student.age || '',
                    photo_url: student.photo_url || '',
                    family_context: student.family_context || '',
                    diagnosis: student.diagnosis || '',
                    difficulties: student.difficulties || [],
                    difficulty_levels: student.difficulty_levels || {},
                    strengths: student.strengths || [],
                    strength_levels: student.strength_levels || {},
                    status: student.status || 'active',
                    evalua_version: student.evalua_version || '',
                    // EvaluaResult is the SOLE source of truth for evalua fields
                    // Never use student.evalua_cognitive as base — it lacks custom keys like perceptual_org2
                    evalua_cognitive: matchingResult?.cognitive_results || student.evalua_cognitive || {},
                    evalua_reading:   matchingResult?.reading_results   || student.evalua_reading   || {},
                    evalua_writing:   matchingResult?.writing_results   || student.evalua_writing   || {},
                    evalua_math:      matchingResult?.math_results      || student.evalua_math      || {},
                    academic_performance: student.academic_performance || {},
                });
                setEvaluaLoaded(true);
            });
        } else {
            setCourseLetter('');
            setFormData({
                full_name: '',
                course: '',
                birth_date: '',
                age: '',
                photo_url: '',
                family_context: '',
                diagnosis: '',
                difficulties: [],
                difficulty_levels: {},
                strengths: [],
                strength_levels: {},
                status: 'active',
                evalua_version: '',
                evalua_cognitive: {},
                evalua_reading: {},
                evalua_writing: {},
                evalua_math: {},
                academic_performance: {},
            });
            setEvaluaLoaded(true);
        }
    }, [student, isOpen]);

    const handleFileUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        e.target.value = '';

        setUploading(true);
        setPhotoMessage('');
        const result = await base44.integrations.Core.UploadFile({ file });
        const newUrl = result.file_url;

        // Guardar en BD inmediatamente si es un estudiante existente
        if (student?.id) {
            await base44.entities.Student.update(student.id, { photo_url: newUrl });
        }

        setFormData(prev => ({ ...prev, photo_url: newUrl }));
        setUploading(false);
        setPhotoMessage('Foto guardada correctamente');
        setTimeout(() => setPhotoMessage(''), 3000);
    };

    const handleRemovePhoto = async () => {
        // Si estamos editando un estudiante existente con foto guardada, eliminarla en la BD primero
        if (student?.id && student?.photo_url) {
            setUploading(true);
            setPhotoMessage('Eliminando foto...');
            await base44.functions.invoke('deleteStudentPhoto', { student_id: student.id });
            // Re-fetch para actualizar la UI inmediatamente
            if (onRefetch) await onRefetch();
            setUploading(false);
        }
        // Actualizar estado local solo tras confirmar (o si es un estudiante nuevo sin foto en BD)
        setFormData(prev => ({ ...prev, photo_url: '' }));
        setPhotoMessage('Foto eliminada correctamente');
        setTimeout(() => setPhotoMessage(''), 3000);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const fullCourse = courseLetter ? `${formData.course} ${courseLetter.toUpperCase()}` : formData.course;
        const dataToSubmit = {
            ...formData,
            course: fullCourse,
            photo_url: formData.photo_url || null,
        };
        onSubmit(dataToSubmit);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold">
                        {student ? 'Editar Estudiante' : 'Nuevo Estudiante'}
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 mt-4">
                    <Tabs defaultValue="basic" className="w-full">
                        <TabsList className="grid w-full grid-cols-3 h-auto">
                            <TabsTrigger value="basic" className="text-xs sm:text-sm px-2 py-2 sm:px-4">Datos B.</TabsTrigger>
                            <TabsTrigger value="evalua" className="text-xs sm:text-sm px-2 py-2 sm:px-4">Evalúa</TabsTrigger>
                            <TabsTrigger value="skills" className="text-xs sm:text-sm px-2 py-2 sm:px-4">Dif. y Fort.</TabsTrigger>
                        </TabsList>

                        <TabsContent value="basic" className="space-y-6 mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="full_name">Nombre Completo *</Label>
                            <Input
                                id="full_name"
                                value={formData.full_name}
                                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="course">Curso *</Label>
                            <div className="flex gap-2">
                                <Select
                                    value={formData.course}
                                    onValueChange={(value) => setFormData({ ...formData, course: value })}
                                    required
                                >
                                    <SelectTrigger className="flex-1">
                                        <SelectValue placeholder="Seleccionar curso" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Kinder">Kinder</SelectItem>
                                        <SelectItem value="1° Básico">1° Básico</SelectItem>
                                        <SelectItem value="2° Básico">2° Básico</SelectItem>
                                        <SelectItem value="3° Básico">3° Básico</SelectItem>
                                        <SelectItem value="4° Básico">4° Básico</SelectItem>
                                        <SelectItem value="5° Básico">5° Básico</SelectItem>
                                        <SelectItem value="6° Básico">6° Básico</SelectItem>
                                        <SelectItem value="7° Básico">7° Básico</SelectItem>
                                        <SelectItem value="8° Básico">8° Básico</SelectItem>
                                        <SelectItem value="1° Medio">1° Medio</SelectItem>
                                        <SelectItem value="2° Medio">2° Medio</SelectItem>
                                        <SelectItem value="3° Medio">3° Medio</SelectItem>
                                        <SelectItem value="4° Medio">4° Medio</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Select
                                    value={courseLetter}
                                    onValueChange={(value) => setCourseLetter(value)}
                                >
                                    <SelectTrigger className="w-24">
                                        <SelectValue placeholder="Letra" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {['A','B','C','D','E','F','G','H'].map(l => (
                                            <SelectItem key={l} value={l}>{l}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            {formData.course && (
                                <p className="text-xs text-slate-500">
                                    Curso completo: <span className="font-medium text-slate-700">{formData.course}{courseLetter ? ` ${courseLetter}` : ''}</span>
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label>Fecha de Nacimiento</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start text-left font-normal"
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {formData.birth_date ? format(new Date(formData.birth_date), 'PPP', { locale: es }) : 'Seleccionar fecha'}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar
                                        mode="single"
                                        selected={formData.birth_date ? new Date(formData.birth_date) : undefined}
                                        onSelect={(date) => {
                                            if (date) {
                                                setFormData({ ...formData, birth_date: format(date, 'yyyy-MM-dd') });
                                            }
                                        }}
                                        locale={es}
                                        disabled={(date) => date > new Date()}
                                        captionLayout="dropdown-buttons"
                                        fromYear={1990}
                                        toYear={new Date().getFullYear()}
                                        initialFocus
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="age">Edad (calculada automáticamente)</Label>
                            <Input
                                id="age"
                                type="text"
                                value={formData.age}
                                disabled
                                className="bg-slate-50 text-slate-600"
                                placeholder="Se calcula desde la fecha de nacimiento"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="status">Estado</Label>
                            <Select
                                value={formData.status}
                                onValueChange={(value) => setFormData({ ...formData, status: value })}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="active">Activo</SelectItem>
                                    <SelectItem value="inactive">Inactivo</SelectItem>
                                    <SelectItem value="graduated">Graduado</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Fotografía</Label>
                        <div className="flex items-center gap-4 flex-wrap">
                            {formData.photo_url ? (
                                <img
                                    key={formData.photo_url}
                                    src={formData.photo_url}
                                    alt="Preview"
                                    className="w-20 h-20 rounded-full object-cover border-2 border-slate-200"
                                />
                            ) : (
                                <div className="w-20 h-20 rounded-full bg-slate-100 border-2 border-dashed border-slate-300 flex items-center justify-center text-slate-400 text-xs text-center">
                                    Sin foto
                                </div>
                            )}
                            <label className="cursor-pointer">
                                <div className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-2">
                                    <Upload className="w-4 h-4" />
                                    <span className="text-sm">{uploading ? 'Subiendo...' : 'Subir Foto'}</span>
                                </div>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileUpload}
                                    className="hidden"
                                    disabled={uploading}
                                />
                            </label>
                            {formData.photo_url && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleRemovePhoto}
                                    className="text-red-500 border-red-200 hover:bg-red-50 hover:text-red-600"
                                >
                                    <X className="w-4 h-4 mr-1" />
                                    Eliminar Foto
                                </Button>
                            )}
                        </div>
                        {photoMessage && (
                            <div className="flex items-center gap-1.5 text-sm text-green-600 mt-1">
                                <CheckCircle className="w-4 h-4" />
                                {photoMessage}
                            </div>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="family_context">Dinámica Familiar</Label>
                        <Textarea
                            id="family_context"
                            value={formData.family_context}
                            onChange={(e) => setFormData({ ...formData, family_context: e.target.value })}
                            rows={3}
                            placeholder="Estructura familiar, clima emocional..."
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="evalua_version">Versión Evalúa</Label>
                        <Select
                            value={formData.evalua_version}
                            onValueChange={(value) => setFormData({ ...formData, evalua_version: value })}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar versión" />
                            </SelectTrigger>
                            <SelectContent>
                                {["Evalúa 0","Evalúa 1","Evalúa 2","Evalúa 3","Evalúa 4","Evalúa 5","Evalúa 6","Evalúa 7","Evalúa 8","Evalúa 9","Evalúa 10"].map(v => (
                                    <SelectItem key={v} value={v}>{v}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="diagnosis">Diagnóstico / Evaluaciones</Label>
                        <Textarea
                            id="diagnosis"
                            value={formData.diagnosis}
                            onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                            rows={3}
                            placeholder="Resultados de evaluaciones estandarizadas..."
                        />
                    </div>
                        </TabsContent>

                        <TabsContent value="evalua" className="mt-6">
                            <EvaluaDataForm formData={formData} setFormData={setFormData} />
                        </TabsContent>

                        <TabsContent value="skills" className="space-y-6 mt-6">
                    <SkillSelector
                        label="Dificultades"
                        color="rose"
                        skills={formData.difficulties}
                        levels={formData.difficulty_levels}
                        onSkillsChange={(difficulties) => setFormData(prev => ({ ...prev, difficulties }))}
                        onLevelsChange={(difficulty_levels) => setFormData(prev => ({ ...prev, difficulty_levels }))}
                        suggestions={['Lectoescritura', 'Funciones Ejecutivas', 'Cálculo', 'Atención', 'Memoria', 'Comprensión Lectora']}
                    />

                    <SkillSelector
                        label="Fortalezas"
                        color="emerald"
                        skills={formData.strengths}
                        levels={formData.strength_levels}
                        onSkillsChange={(strengths) => setFormData(prev => ({ ...prev, strengths }))}
                        onLevelsChange={(strength_levels) => setFormData(prev => ({ ...prev, strength_levels }))}
                        suggestions={['Creatividad', 'Empatía', 'Resiliencia', 'Habilidades Sociales', 'Perseverancia', 'Pensamiento Crítico']}
                    />
                        </TabsContent>
                    </Tabs>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white"
                        >
                            {isLoading ? 'Guardando...' : student ? 'Actualizar' : 'Crear'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}