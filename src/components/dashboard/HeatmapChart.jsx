import React from "react";
import { motion } from "framer-motion";

export default function HeatmapChart({ students }) {
    const difficultyCounts = {};

    students.forEach(student => {
        (student.difficulties || []).forEach(difficulty => {
            difficultyCounts[difficulty] = (difficultyCounts[difficulty] || 0) + 1;
        });
    });

    const sortedDifficulties = Object.entries(difficultyCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 10);

    if (sortedDifficulties.length === 0) {
        return (
            <div className="h-64 flex items-center justify-center text-slate-400">
                <p>No hay dificultades registradas</p>
            </div>
        );
    }

    const maxCount = Math.max(...sortedDifficulties.map(([, count]) => count));

    return (
        <div className="space-y-3">
            {sortedDifficulties.map(([difficulty, count], index) => {
                const percentage = (count / maxCount) * 100;
                const intensity = Math.min(Math.round((count / maxCount) * 5), 5);

                const colors = [
                    'bg-emerald-100 border-emerald-200',
                    'bg-yellow-100 border-yellow-200',
                    'bg-orange-100 border-orange-200',
                    'bg-red-100 border-red-200',
                    'bg-rose-200 border-rose-300',
                    'bg-rose-300 border-rose-400',
                ];

                return (
                    <motion.div
                        key={difficulty}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="relative"
                    >
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-slate-700">{difficulty}</span>
                            <span className="text-sm font-semibold text-slate-900">{count} estudiantes</span>
                        </div>
                        <div className="h-8 bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${percentage}%` }}
                                transition={{ duration: 0.8, delay: index * 0.05 }}
                                className={`h-full ${colors[intensity - 1]} border-r-2 flex items-center justify-end px-3`}
                            >
                                <span className="text-xs font-semibold text-slate-700">
                                    {Math.round(percentage)}%
                                </span>
                            </motion.div>
                        </div>
                    </motion.div>
                );
            })}
        </div>
    );
}