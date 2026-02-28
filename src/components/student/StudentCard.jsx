import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { ChevronRight, GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const statusColors = {
  active: "bg-emerald-100 text-emerald-700",
  inactive: "bg-slate-100 text-slate-500",
  graduated: "bg-violet-100 text-violet-700",
};
const statusLabels = {
  active: "Activo",
  inactive: "Inactivo",
  graduated: "Graduado",
};

export default function StudentCard({ student }) {
  const initials = student.full_name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Link
      to={createPageUrl(`StudentProfile?id=${student.id}`)}
      className="group bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-xl hover:shadow-slate-200/50 hover:border-slate-200 transition-all duration-300 flex items-center gap-4"
    >
      {student.photo_url ? (
        <img
          src={student.photo_url}
          alt={student.full_name}
          className="w-12 h-12 rounded-xl object-cover"
        />
      ) : (
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100 flex items-center justify-center text-violet-600 font-bold text-sm">
          {initials}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm text-slate-800 truncate">{student.full_name}</p>
        <div className="flex items-center gap-2 mt-1">
          <GraduationCap className="w-3 h-3 text-slate-400" />
          <span className="text-xs text-slate-500">{student.course}</span>
          {student.age && <span className="text-xs text-slate-400">· {student.age} años</span>}
        </div>
        <div className="flex flex-wrap gap-1 mt-2">
          {(student.difficulties || []).slice(0, 3).map((d) => (
            <Badge key={d} variant="secondary" className="text-[10px] px-1.5 py-0 bg-red-50 text-red-600 border-0">
              {d}
            </Badge>
          ))}
          {(student.strengths || []).slice(0, 2).map((s) => (
            <Badge key={s} variant="secondary" className="text-[10px] px-1.5 py-0 bg-emerald-50 text-emerald-600 border-0">
              {s}
            </Badge>
          ))}
        </div>
      </div>
      <div className="flex flex-col items-end gap-2">
        <Badge className={`${statusColors[student.status || "active"]} text-[10px] border-0`}>
          {statusLabels[student.status || "active"]}
        </Badge>
        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-violet-500 group-hover:translate-x-0.5 transition-all" />
      </div>
    </Link>
  );
}