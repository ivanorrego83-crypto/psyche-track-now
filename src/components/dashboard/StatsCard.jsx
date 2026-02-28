import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";

export default function StatsCard({ title, value, icon: Icon, gradient, linkTo }) {
    const content = (
        <Card className="group relative overflow-hidden shadow-lg border-0 bg-white hover:shadow-xl transition-all duration-300">
            <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-5 transition-opacity`} />
            <CardContent className="p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-slate-600 mb-2">{title}</p>
                        <p className="text-3xl font-bold text-slate-900">{value}</p>
                    </div>
                    <div className={`p-4 rounded-2xl bg-gradient-to-br ${gradient} shadow-lg`}>
                        <Icon className="w-7 h-7 text-white" />
                    </div>
                </div>
            </CardContent>
        </Card>
    );

    if (linkTo) {
        return (
            <Link to={createPageUrl(linkTo)}>
                <motion.div
                    whileHover={{ scale: 1.02 }}
                    transition={{ type: "spring", stiffness: 300 }}
                >
                    {content}
                </motion.div>
            </Link>
        );
    }

    return content;
}