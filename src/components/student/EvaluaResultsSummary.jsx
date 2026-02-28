import React from "react";
import { Badge } from "@/components/ui/badge";
import { getEvaluaConfig } from "@/components/student/evaluaConfig";

function PercentilBar({ value }) {
    if (value === null || value === undefined) return <span className="text-slate-400 text-xs">N/A</span>;
    const color =
        value >= 75 ? "bg-emerald-500" :
        value >= 50 ? "bg-blue-400" :
        value >= 25 ? "bg-amber-400" : "bg-red-400";
    return (
        <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
            </div>
            <span className="text-xs font-semibold text-slate-700 w-8 text-right">{value}</span>
        </div>
    );
}

function SectionSummary({ label, fields, data }) {
    const validValues = fields
        .map(f => data?.[f.key])
        .filter(v => v !== null && v !== undefined && v !== 0);
    if (validValues.length === 0) return null;
    const avg = Math.round(validValues.reduce((a, b) => a + b, 0) / validValues.length);

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <h4 className="font-semibold text-slate-700 text-sm">{label}</h4>
                <Badge variant="outline" className="text-xs">Promedio: {avg}</Badge>
            </div>
            <div className="space-y-1.5 pl-2">
                {fields.map(field => {
                    const val = data?.[field.key];
                    if (val === null || val === undefined) return null;
                    return (
                        <div key={field.key} className="grid grid-cols-[1fr_auto] items-center gap-2">
                            <span className="text-xs text-slate-500 truncate">{field.label}</span>
                            <div className="w-32">
                                <PercentilBar value={val} />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// evaluaResult (EvaluaResult entity) is the source of truth: it stores all field keys
// including non-standard ones (perceptual_org2, org_perceptiva, Evalúa 0 unique keys, etc.)
// that the Student entity backend silently drops. Fall back to student.evalua_* only when
// no EvaluaResult is available.
export default function EvaluaResultsSummary({ student, evaluaResult }) {
    const version = student.evalua_version;
    const config = getEvaluaConfig(version);
    const sectionLabels = config.sectionLabels || {};

    const cognitiveLabel = sectionLabels.cognitive || "Capacidad Cognitiva";
    const readingLabel = sectionLabels.reading || "Lectura";
    const writingLabel = sectionLabels.writing || "Escritura";

    // Prefer EvaluaResult data (full, unstripped) over student entity cache
    const cogData  = evaluaResult?.cognitive_results || student.evalua_cognitive;
    const readData = evaluaResult?.reading_results   || student.evalua_reading;
    const writeData = evaluaResult?.writing_results  || student.evalua_writing;
    const mathData = evaluaResult?.math_results      || student.evalua_math;

    const hasCognitive = config.cognitive.some(f => cogData?.[f.key] != null);
    const hasReading   = config.reading.some(f => readData?.[f.key] != null);
    const hasWriting   = config.writing.some(f => writeData?.[f.key] != null);
    const hasMath      = config.math?.some(f => mathData?.[f.key] != null);

    if (!hasCognitive && !hasReading && !hasWriting && !hasMath) {
        return <p className="text-slate-500 text-sm">No hay datos de Evalúa registrados</p>;
    }

    return (
        <div className="space-y-4">
            {hasCognitive && (
                <SectionSummary label={cognitiveLabel} fields={config.cognitive} data={cogData} />
            )}
            {hasReading && (
                <SectionSummary label={readingLabel} fields={config.reading} data={readData} />
            )}
            {hasWriting && (
                <SectionSummary label={writingLabel} fields={config.writing} data={writeData} />
            )}
            {hasMath && config.math?.length > 0 && (
                <SectionSummary label="Matemáticas" fields={config.math} data={mathData} />
            )}
        </div>
    );
}