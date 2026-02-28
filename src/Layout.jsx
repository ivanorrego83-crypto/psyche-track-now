import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { LayoutDashboard, Users, LogOut, Target, FileBarChart, ClipboardCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import NotificationBell from "@/components/notifications/NotificationBell";
import ChatBot from "@/components/chatbot/ChatBot";

export default function Layout({ children, currentPageName }) {
    const handleLogout = () => {
        base44.auth.logout();
    };

    const navItems = [
        { name: "Dashboard", path: "Dashboard", icon: LayoutDashboard },
        { name: "Estudiantes", path: "Students", icon: Users },
        { name: "Planes", path: "ActionPlans", icon: Target },
        { name: "Evalúa", path: "EvaluaAssessments", icon: ClipboardCheck },
        { name: "Reportes", path: "Reports", icon: FileBarChart },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20">
            <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center gap-8">
                            <Link to={createPageUrl('Dashboard')} className="flex items-center gap-3 group">
                                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all">
                                    <span className="text-white font-bold text-lg">P</span>
                                </div>
                                <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                                    PsycheTrack
                                </span>
                            </Link>

                            <div className="hidden md:flex items-center gap-1">
                                {navItems.map((item) => {
                                    const Icon = item.icon;
                                    const isActive = currentPageName === item.path;
                                    return (
                                        <Link key={item.path} to={createPageUrl(item.path)}>
                                            <div
                                                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                                                    isActive
                                                        ? 'bg-indigo-50 text-indigo-600 font-medium'
                                                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                                }`}
                                            >
                                                <Icon className="w-4 h-4" />
                                                <span>{item.name}</span>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                            </div>

                            <div className="flex items-center gap-2">
                            <NotificationBell />
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all"
                            >
                                <LogOut className="w-4 h-4" />
                                <span className="hidden sm:inline">Salir</span>
                            </button>
                            </div>
                    </div>
                </div>
            </nav>

            <main className="pb-8">
                {children}
            </main>

            <ChatBot />
            </div>
            );
            }