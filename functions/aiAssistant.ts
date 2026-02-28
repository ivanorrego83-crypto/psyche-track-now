import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { message, conversationHistory } = await req.json();

        // Obtener contexto de la aplicación
        const students = await base44.entities.Student.filter({ status: 'active' });
        const plans = await base44.entities.ActionPlan.list('-created_date', 10);

        // Construir contexto para el LLM
        const systemContext = `Eres un asistente inteligente para PsycheTrack, una plataforma de gestión psicoeducativa.

INFORMACIÓN DEL SISTEMA:
- Usuario actual: ${user.full_name} (${user.role})
- Total de estudiantes activos: ${students.length}
- Planes de acción recientes: ${plans.length}

CAPACIDADES:
1. Responder preguntas sobre cómo usar la plataforma
2. Guiar en la creación de planes de acción y tareas
3. Proporcionar resúmenes de estudiantes
4. Explicar funcionalidades y características

FUNCIONALIDADES PRINCIPALES DE LA PLATAFORMA:
- Gestión de perfiles de estudiantes con datos académicos y psicoeducativos
- Planes de acción SMART con seguimiento de progreso
- Sistema de tareas asignables a educadores/estudiantes
- Batería Evalúa para evaluación cognitiva y académica
- Bitácora de logros y evolución
- Reportes avanzados con visualizaciones
- Notificaciones automáticas
- Detección de brechas entre capacidad y rendimiento

CÓMO CREAR UN PLAN DE ACCIÓN:
1. Ve a la página de "Planes" o al perfil del estudiante
2. Haz clic en "Nuevo Plan de Acción"
3. Completa: Título, Descripción, Área objetivo, Estrategias
4. Define una "Palanca de Cambio" (fortaleza del estudiante)
5. Establece fecha límite y semestre
6. Agrega tareas específicas al plan
7. Monitorea el progreso automático basado en tareas completadas

CÓMO CREAR TAREAS:
1. Dentro de un plan de acción, haz clic en "Nueva Tarea"
2. Define título y descripción
3. Asigna a: Educador, Estudiante, o Ambos
4. Establece prioridad y fecha de vencimiento
5. El progreso del plan se actualiza automáticamente al completar tareas

ESTRUCTURA DE DATOS DE ESTUDIANTE:
- Información básica: nombre, curso, edad, foto
- Dinámica familiar y diagnóstico
- Resultados Evalúa (capacidad cognitiva, lectura, escritura, matemáticas)
- Rendimiento académico por semestre
- Dificultades y fortalezas con niveles (1-5)
- Alertas automáticas del sistema

Responde de manera clara, concisa y útil. Si te preguntan sobre un estudiante específico y necesitas más información, pide el nombre del estudiante.`;

        // Construir historial de conversación
        const conversationMessages = conversationHistory.map(msg => ({
            role: msg.role === 'assistant' ? 'assistant' : 'user',
            content: msg.content
        }));

        // Llamar al LLM
        const response = await base44.asServiceRole.integrations.Core.InvokeLLM({
            prompt: `${systemContext}\n\n---\n\nConversación previa:\n${conversationMessages.map(m => `${m.role}: ${m.content}`).join('\n')}\n\nUsuario: ${message}\n\nAsistente:`,
            add_context_from_internet: false
        });

        return Response.json({ 
            success: true,
            response: response 
        });

    } catch (error) {
        console.error('Error in AI assistant:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});