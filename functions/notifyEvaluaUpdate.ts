import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const { event, data } = await req.json();

        // Solo procesar actualizaciones de estudiantes
        if (event.type !== 'update' || event.entity_name !== 'Student') {
            return Response.json({ success: true, message: 'Event ignored' });
        }

        const student = data;

        // Verificar si se actualizaron datos de Evalúa
        const evaluaFields = ['evalua_version', 'evalua_cognitive', 'evalua_reading', 'evalua_writing', 'evalua_math'];
        const hasEvaluaUpdate = evaluaFields.some(field => student[field] != null);

        if (hasEvaluaUpdate && student.created_by) {
            // Crear notificación para el profesor
            await base44.asServiceRole.entities.Notification.create({
                title: `Resultados Evalúa actualizados`,
                message: `Los resultados del test Evalúa de ${student.full_name} han sido actualizados.`,
                type: 'evalua_update',
                priority: 'medium',
                student_id: student.id,
                user_email: student.created_by,
                read: false
            });
        }

        return Response.json({ success: true });

    } catch (error) {
        console.error('Error in notifyEvaluaUpdate:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});