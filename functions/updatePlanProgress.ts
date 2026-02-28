import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const { event, data } = await req.json();

        // Solo procesar cambios en tareas
        if (event.entity_name !== 'Task') {
            return Response.json({ success: true, message: 'Event ignored' });
        }

        const task = data;
        const actionPlanId = task.action_plan_id;

        if (!actionPlanId) {
            return Response.json({ success: true, message: 'No action plan associated' });
        }

        // Obtener todas las tareas del plan
        const allTasks = await base44.asServiceRole.entities.Task.filter({ 
            action_plan_id: actionPlanId 
        });

        if (allTasks.length === 0) {
            return Response.json({ success: true, message: 'No tasks found' });
        }

        // Calcular progreso
        const completedTasks = allTasks.filter(t => t.status === 'completed').length;
        const progress = Math.round((completedTasks / allTasks.length) * 100);

        // Actualizar el plan de acción
        await base44.asServiceRole.entities.ActionPlan.update(actionPlanId, { progress });

        // Si el progreso es 100%, actualizar estado a achieved
        if (progress === 100) {
            await base44.asServiceRole.entities.ActionPlan.update(actionPlanId, { 
                status: 'achieved' 
            });
        }

        return Response.json({ 
            success: true, 
            progress,
            total_tasks: allTasks.length,
            completed_tasks: completedTasks
        });

    } catch (error) {
        console.error('Error updating plan progress:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});