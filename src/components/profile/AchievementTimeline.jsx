import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Award, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function AchievementTimeline({ achievements }) {
    if (achievements.length === 0) {
        return (
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardContent className="py-16 text-center">
                    <Award className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                    <p className="text-slate-500">No hay logros registrados aún</p>
                    <p className="text-sm text-slate-400 mt-2">
                        Comienza a registrar los pequeños grandes éxitos
                    </p>
                </CardContent>
            </Card>
        );
    }

    const categoryColors = {
        socioemocional: 'bg-purple-100 text-purple-700 border-purple-200',
        academico: 'bg-blue-100 text-blue-700 border-blue-200',
        conductual: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        cognitivo: 'bg-amber-100 text-amber-700 border-amber-200',
        comunicativo: 'bg-pink-100 text-pink-700 border-pink-200',
        otro: 'bg-slate-100 text-slate-700 border-slate-200',
    };

    const impactIcons = {
        minor: '⭐',
        moderate: '⭐⭐',
        significant: '⭐⭐⭐',
    };

    return (
        <div className="space-y-6">
            {achievements.map((achievement, index) => (
                <motion.div
                    key={achievement.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                >
                    <Card className="shadow-lg border-0 bg-white hover:shadow-xl transition-all">
                        <CardContent className="p-6">
                            <div className="flex gap-4">
                                <div className="flex-shrink-0">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center shadow-lg">
                                        <Award className="w-6 h-6 text-white" />
                                    </div>
                                    {index !== achievements.length - 1 && (
                                        <div className="w-0.5 h-12 bg-gradient-to-b from-slate-200 to-transparent mx-auto mt-2" />
                                    )}
                                </div>

                                <div className="flex-1">
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            {achievement.category && (
                                                <Badge className={categoryColors[achievement.category] || categoryColors.otro}>
                                                    {achievement.category}
                                                </Badge>
                                            )}
                                            {achievement.impact_level && (
                                                <span className="text-lg">
                                                    {impactIcons[achievement.impact_level]}
                                                </span>
                                            )}
                                        </div>
                                        <span className="text-sm text-slate-500">
                                            {new Date(achievement.created_date).toLocaleDateString('es-ES', {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric'
                                            })}
                                        </span>
                                    </div>

                                    <p className="text-slate-900 leading-relaxed mb-2">
                                        {achievement.description}
                                    </p>

                                    {achievement.related_strength && (
                                        <div className="flex items-center gap-2 text-sm">
                                            <Sparkles className="w-4 h-4 text-emerald-500" />
                                            <span className="text-slate-600">
                                                Fortaleza: <span className="font-medium text-emerald-600">{achievement.related_strength}</span>
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            ))}
        </div>
    );
}