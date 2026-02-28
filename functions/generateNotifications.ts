import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (user?.role !== 'admin') {
            return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        const notifications = [];
        const today = new Date();
        const sevenDaysFromNow = new Date(today);
        sevenDaysFromNow.setDate(today.getDate() + 7);

        // 1. Verificar planes próximos a vencer
        const actionPlans = await base44.asServiceRole.entities.ActionPlan.filter({ 
            status: 'in_progress' 
        });

        for (const plan of actionPlans) {
            if (plan.due_date) {
                const dueDate = new Date(plan.due_date);
                const daysUntilDue = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));

                if (daysUntilDue <= 7 && daysUntilDue >= 0) {
                    // Verificar si ya existe una notificación similar reciente
                    const existingNotifications = await base44.asServiceRole.entities.Notification.filter({
                        action_plan_id: plan.id,
                        type: 'plan_due',
                        user_email: plan.created_by
                    });

                    const recentNotification = existingNotifications.find(n => {
                        const notifDate = new Date(n.created_date);
                        const daysSince = Math.ceil((today - notifDate) / (1000 * 60 * 60 * 24));
                        return daysSince < 3;
                    });

                    if (!recentNotification) {
                        notifications.push({
                            title: `Plan de acción próximo a vencer`,
                            message: `El plan "${plan.title}" vence en ${daysUntilDue} día${daysUntilDue !== 1 ? 's' : ''}`,
                            type: 'plan_due',
                            priority: daysUntilDue <= 3 ? 'high' : 'medium',
                            student_id: plan.student_id,
                            action_plan_id: plan.id,
                            user_email: plan.created_by,
                            read: false
                        });
                    }
                }
            }
        }

        // 2. Verificar alertas automáticas de estudiantes
        const students = await base44.asServiceRole.entities.Student.filter({ status: 'active' });

        for (const student of students) {
            // Alerta por bajo rendimiento académico
            if (student.academic_performance) {
                const { language_s1, language_s2, math_s1, math_s2 } = student.academic_performance;
                const scores = [language_s1, language_s2, math_s1, math_s2].filter(s => s != null);
                
                if (scores.length > 0) {
                    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
                    
                    if (avgScore < 4.0) {
                        const existingAlerts = await base44.asServiceRole.entities.Notification.filter({
                            student_id: student.id,
                            type: 'performance_alert',
                            user_email: student.created_by
                        });

                        const recentAlert = existingAlerts.find(n => {
                            const notifDate = new Date(n.created_date);
                            const daysSince = Math.ceil((today - notifDate) / (1000 * 60 * 60 * 24));
                            return daysSince < 14;
                        });

                        if (!recentAlert) {
                            notifications.push({
                                title: `Alerta de rendimiento académico`,
                                message: `${student.full_name} tiene un promedio de ${avgScore.toFixed(1)}. Considera revisar su plan de acción.`,
                                type: 'performance_alert',
                                priority: 'high',
                                student_id: student.id,
                                user_email: student.created_by,
                                read: false
                            });
                        }
                    }
                }
            }

            // Alerta por discrepancia entre capacidad cognitiva y rendimiento
            if (student.evalua_cognitive && student.academic_performance) {
                const cognitiveScores = Object.values(student.evalua_cognitive).filter(v => v != null);
                if (cognitiveScores.length > 0) {
                    const avgCognitive = cognitiveScores.reduce((a, b) => a + b, 0) / cognitiveScores.length;
                    
                    const { language_s1, language_s2, math_s1, math_s2 } = student.academic_performance;
                    const academicScores = [language_s1, language_s2, math_s1, math_s2].filter(s => s != null);
                    
                    if (academicScores.length > 0) {
                        const avgAcademic = academicScores.reduce((a, b) => a + b, 0) / academicScores.length;
                        
                        // Si capacidad cognitiva es alta (>50 percentil) pero rendimiento bajo (<5.0)
                        if (avgCognitive > 50 && avgAcademic < 5.0) {
                            const existingAlerts = await base44.asServiceRole.entities.Notification.filter({
                                student_id: student.id,
                                type: 'performance_alert',
                                user_email: student.created_by
                            });

                            const recentAlert = existingAlerts.find(n => {
                                const notifDate = new Date(n.created_date);
                                const daysSince = Math.ceil((today - notifDate) / (1000 * 60 * 60 * 24));
                                return daysSince < 14 && n.message.includes('capacidad cognitiva');
                            });

                            if (!recentAlert) {
                                notifications.push({
                                    title: `Brecha entre capacidad y rendimiento detectada`,
                                    message: `${student.full_name} tiene alta capacidad cognitiva (p${avgCognitive.toFixed(0)}) pero rendimiento académico bajo (${avgAcademic.toFixed(1)}). Posible subrendimiento.`,
                                    type: 'performance_alert',
                                    priority: 'high',
                                    student_id: student.id,
                                    user_email: student.created_by,
                                    read: false
                                });
                            }
                        }
                    }
                }
            }
        }

        // Crear todas las notificaciones
        if (notifications.length > 0) {
            await base44.asServiceRole.entities.Notification.bulkCreate(notifications);
        }

        return Response.json({ 
            success: true, 
            notifications_created: notifications.length,
            message: `Se generaron ${notifications.length} notificaciones`
        });

    } catch (error) {
        console.error('Error generating notifications:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});