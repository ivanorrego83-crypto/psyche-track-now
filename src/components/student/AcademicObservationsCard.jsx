import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText } from "lucide-react";

export default function AcademicObservationsCard({ student }) {
  const observations = student.academic_performance || {};
  const hasObservations = observations.language_observation || observations.math_observation;

  if (!hasObservations) return null;

  return (
    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2">
          <FileText className="w-5 h-5 text-indigo-600" />
          Observaciones Cualitativas
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {observations.language_observation && (
          <div>
            <h4 className="font-semibold text-slate-700 mb-2 text-sm">Lenguaje</h4>
            <p className="text-slate-600 text-sm leading-relaxed bg-blue-50 rounded-lg p-3 border border-blue-100">
              {observations.language_observation}
            </p>
          </div>
        )}
        {observations.math_observation && (
          <div>
            <h4 className="font-semibold text-slate-700 mb-2 text-sm">Matemáticas</h4>
            <p className="text-slate-600 text-sm leading-relaxed bg-amber-50 rounded-lg p-3 border border-amber-100">
              {observations.math_observation}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}