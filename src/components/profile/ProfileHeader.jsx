import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, BookOpen, Calendar } from "lucide-react";

export default function ProfileHeader({ student }) {
    return (
        <Card className="shadow-lg border-0 bg-white overflow-hidden">
            <div className="h-32 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500" />
            <CardContent className="relative pt-0 pb-6 px-6">
                <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-end -mt-16">
                    {student.photo_url ? (
                        <img
                            src={student.photo_url}
                            alt={student.full_name}
                            className="w-32 h-32 rounded-2xl border-4 border-white shadow-xl object-cover"
                        />
                    ) : (
                        <div className="w-32 h-32 rounded-2xl border-4 border-white shadow-xl bg-white flex items-center justify-center">
                            <User className="w-16 h-16 text-slate-300" />
                        </div>
                    )}

                    <div className="flex-1 sm:mb-4">
                        <h1 className="text-3xl font-bold text-slate-900 mb-2">
                            {student.full_name}
                        </h1>
                        <div className="flex flex-wrap items-center gap-4 text-slate-600">
                            <div className="flex items-center gap-2">
                                <BookOpen className="w-5 h-5" />
                                <span>{student.course}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Calendar className="w-5 h-5" />
                                <span>{student.age} años</span>
                            </div>
                            <Badge
                                className={
                                    student.status === 'active'
                                        ? 'bg-emerald-100 text-emerald-700'
                                        : 'bg-slate-100 text-slate-600'
                                }
                            >
                                {student.status === 'active' ? 'Activo' : student.status === 'inactive' ? 'Inactivo' : 'Graduado'}
                            </Badge>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-slate-100">
                    <div className="space-y-2">
                        <h3 className="font-semibold text-slate-700 flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-rose-400" />
                            Dificultades ({student.difficulties?.length || 0})
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {student.difficulties?.map((difficulty) => (
                                <Badge key={difficulty} variant="secondary" className="bg-rose-100 text-rose-700 border-rose-200">
                                    {difficulty}
                                </Badge>
                            )) || <span className="text-sm text-slate-400">No registradas</span>}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <h3 className="font-semibold text-slate-700 flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-emerald-400" />
                            Fortalezas ({student.strengths?.length || 0})
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {student.strengths?.map((strength) => (
                                <Badge key={strength} variant="secondary" className="bg-emerald-100 text-emerald-700 border-emerald-200">
                                    {strength}
                                </Badge>
                            )) || <span className="text-sm text-slate-400">No registradas</span>}
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}