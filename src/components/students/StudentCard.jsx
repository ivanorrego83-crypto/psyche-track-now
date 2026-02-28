import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, User, BookOpen, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function StudentCard({ student, onEdit, onDelete }) {
    const difficultiesCount = student.difficulties?.length || 0;
    const strengthsCount = student.strengths?.length || 0;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2 }}
        >
            <Card className="group relative overflow-hidden shadow-lg border-0 bg-white hover:shadow-2xl transition-all duration-300">
                <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 opacity-90" />
                
                <CardContent className="pt-16 pb-6 px-6 relative">
                    <div className="absolute top-8 left-6">
                        {student.photo_url ? (
                            <img
                                src={student.photo_url}
                                alt={student.full_name}
                                className="w-20 h-20 rounded-full border-4 border-white shadow-lg object-cover"
                            />
                        ) : (
                            <div className="w-20 h-20 rounded-full border-4 border-white shadow-lg bg-white flex items-center justify-center">
                                <User className="w-10 h-10 text-slate-300" />
                            </div>
                        )}
                    </div>

                    <div className="absolute top-4 right-4 flex gap-1">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                                e.preventDefault();
                                onEdit(student);
                            }}
                            className="bg-white/90 hover:bg-white shadow-md"
                        >
                            <Edit className="w-4 h-4 text-slate-600" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                                e.preventDefault();
                                onDelete(student);
                            }}
                            className="bg-white/90 hover:bg-white shadow-md hover:text-red-500"
                        >
                            <Trash2 className="w-4 h-4 text-slate-600" />
                        </Button>
                    </div>

                    <Link to={createPageUrl('StudentProfile') + `?id=${student.id}`}>
                        <div className="mt-8">
                            <h3 className="text-xl font-bold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">
                                {student.full_name}
                            </h3>
                            <div className="flex items-center gap-2 mb-4">
                                <BookOpen className="w-4 h-4 text-slate-400" />
                                <p className="text-sm text-slate-600">
                                    {student.course} · {student.age}
                                </p>
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-rose-400" />
                                    <span className="text-sm text-slate-600">
                                        {difficultiesCount} {difficultiesCount === 1 ? 'dificultad' : 'dificultades'}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <TrendingUp className="w-4 h-4 text-emerald-500" />
                                    <span className="text-sm font-medium text-emerald-600">
                                        {strengthsCount} {strengthsCount === 1 ? 'fortaleza' : 'fortalezas'}
                                    </span>
                                </div>
                            </div>

                            {student.status && (
                                <div className="mt-3">
                                    <Badge
                                        variant="secondary"
                                        className={
                                            student.status === 'active'
                                                ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                                                : 'bg-slate-100 text-slate-600'
                                        }
                                    >
                                        {student.status === 'active' ? 'Activo' : student.status === 'inactive' ? 'Inactivo' : 'Graduado'}
                                    </Badge>
                                </div>
                            )}
                        </div>
                    </Link>
                </CardContent>
            </Card>
        </motion.div>
    );
}