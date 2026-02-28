import React from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Bell, CheckCheck, Clock, AlertTriangle, TrendingUp, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { es } from "date-fns/locale";

const typeIcons = {
    plan_due: Clock,
    evalua_update: TrendingUp,
    performance_alert: AlertTriangle,
    achievement: Award,
    general: Bell,
};

const typeColors = {
    plan_due: "text-orange-500",
    evalua_update: "text-blue-500",
    performance_alert: "text-red-500",
    achievement: "text-green-500",
    general: "text-slate-500",
};

const priorityColors = {
    low: "border-l-slate-300",
    medium: "border-l-yellow-400",
    high: "border-l-red-500",
};

export default function NotificationPanel({ notifications, onClose }) {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const markAsReadMutation = useMutation({
        mutationFn: (id) => base44.entities.Notification.update(id, { read: true }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        },
    });

    const markAllAsReadMutation = useMutation({
        mutationFn: async () => {
            const unread = notifications.filter(n => !n.read);
            await Promise.all(unread.map(n => base44.entities.Notification.update(n.id, { read: true })));
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        },
    });

    const handleNotificationClick = (notification) => {
        markAsReadMutation.mutate(notification.id);
        
        if (notification.student_id) {
            navigate(createPageUrl(`StudentProfile?id=${notification.student_id}`));
            onClose();
        } else if (notification.action_plan_id) {
            navigate(createPageUrl('ActionPlans'));
            onClose();
        }
    };

    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <div className="flex flex-col h-full max-h-[600px]">
            <div className="flex items-center justify-between p-4 border-b">
                <div>
                    <h3 className="font-semibold text-lg">Notificaciones</h3>
                    {unreadCount > 0 && (
                        <p className="text-xs text-slate-500">{unreadCount} sin leer</p>
                    )}
                </div>
                {unreadCount > 0 && (
                    <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => markAllAsReadMutation.mutate()}
                    >
                        <CheckCheck className="w-4 h-4 mr-2" />
                        Marcar todas
                    </Button>
                )}
            </div>

            <ScrollArea className="flex-1">
                {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-8 text-center">
                        <Bell className="w-12 h-12 text-slate-300 mb-3" />
                        <p className="text-slate-500">No hay notificaciones</p>
                    </div>
                ) : (
                    <div className="divide-y">
                        {notifications.map((notification) => {
                            const Icon = typeIcons[notification.type];
                            return (
                                <div
                                    key={notification.id}
                                    onClick={() => handleNotificationClick(notification)}
                                    className={`p-4 hover:bg-slate-50 cursor-pointer border-l-4 ${priorityColors[notification.priority]} ${
                                        !notification.read ? 'bg-blue-50/50' : ''
                                    }`}
                                >
                                    <div className="flex gap-3">
                                        <div className={`flex-shrink-0 ${typeColors[notification.type]}`}>
                                            <Icon className="w-5 h-5" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-2">
                                                <h4 className={`text-sm font-medium ${!notification.read ? 'text-slate-900' : 'text-slate-600'}`}>
                                                    {notification.title}
                                                </h4>
                                                {!notification.read && (
                                                    <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1" />
                                                )}
                                            </div>
                                            <p className="text-xs text-slate-500 mt-1">
                                                {notification.message}
                                            </p>
                                            <p className="text-xs text-slate-400 mt-2">
                                                {format(new Date(notification.created_date), "d 'de' MMM 'a las' HH:mm", { locale: es })}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </ScrollArea>
        </div>
    );
}