import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Target, Calendar, Lightbulb } from "lucide-react";
import { motion } from "framer-motion";

export default function ActionPlanCard({ plan, onEdit }) {
    const statusConfig = {
        pending: { label: 'Pendiente', color: 'bg-slate-100 text-slate-700 border-slate-200' },
        in_progress: { label: 'En Curso', color: 'bg-blue-100 text-blue-700 border-blue-200' },
        achieved: { label: 'Logrado', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
    };

    const effectivenessConfig = {
        not_effective: { label: 'No efectiva', icon: '🔴', color: 'bg-red-50 text-red-700 border-red-200', description: 'Requiere cambio de estrategia' },
        in_progress: { label: 'En proceso', icon: '🟡', color: 'bg-yellow-50 text-yellow-700 border-yellow-200', description: 'Mostrando progresos leves' },
        consolidated: { label: 'Consolidada', icon: '🟢', color: 'bg-green-50 text-green-700 border-green-200', description: 'Aplicación autónoma' },
    };

    const config = statusConfig[plan.status] || statusConfig.pending;
    const effectivenessStatus = effectivenessConfig[plan.strategy_effectiveness] || effectivenessConfig.in_progress;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
        >
            <Card className="shadow-lg border-0 bg-white hover:shadow-xl transition-all group">
                <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                            <div className="p-2 rounded-lg bg-emerald-100">
                                <Target className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div className="flex-1">
                                <CardTitle className="text-lg mb-2">{plan.title}</CardTitle>
                                <Badge className={config.color}>
                                    {config.label}
                                </Badge>
                            </div>
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onEdit(plan)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <Edit className="w-4 h-4" />
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    {plan.description && (
                        <p className="text-sm text-slate-600 leading-relaxed">
                            {plan.description}
                        </p>
                    )}

                    {plan.target_area && (
                       <div className="flex items-center gap-2">
                           <span className="text-xs font-medium text-slate-500">Área:</span>
                           <Badge variant="outline" className="text-xs">
                               {plan.target_area}
                           </Badge>
                       </div>
                    )}

                    {plan.strength_used && (
                       <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-200">
                           <div className="flex items-start gap-2">
                               <Lightbulb className="w-4 h-4 text-emerald-600 mt-0.5" />
                               <div>
                                   <p className="text-xs font-semibold text-emerald-800 mb-1">Palanca de Cambio:</p>
                                   <p className="text-xs text-emerald-700">{plan.strength_used}</p>
                               </div>
                           </div>
                       </div>
                    )}

                    {plan.strategy_effectiveness && (
                       <div className={`rounded-lg p-3 border ${effectivenessStatus.color}`}>
                           <div className="flex items-center gap-2 mb-1">
                               <span className="text-sm">{effectivenessStatus.icon}</span>
                               <span className="text-xs font-semibold">{effectivenessStatus.label}</span>
                           </div>
                           <p className="text-[10px] opacity-75">{effectivenessStatus.description}</p>
                       </div>
                    )}

                    {plan.due_date && (
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                            <Calendar className="w-4 h-4" />
                            <span>
                                {new Date(plan.due_date).toLocaleDateString('es-ES', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric'
                                })}
                            </span>
                        </div>
                    )}

                    <div>
                        <div className="flex justify-between text-sm mb-2">
                            <span className="font-medium text-slate-700">Progreso</span>
                            <span className="font-semibold text-indigo-600">{plan.progress || 0}%</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${plan.progress || 0}%` }}
                                transition={{ duration: 0.5 }}
                                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}