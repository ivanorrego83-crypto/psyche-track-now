import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);

        const user = await base44.auth.me();
        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { student_id } = await req.json();

        if (!student_id) {
            return Response.json({ error: 'student_id is required' }, { status: 400 });
        }

        // Update ONLY the photo_url field to null — nothing else
        await base44.asServiceRole.entities.Student.update(student_id, { photo_url: null });

        return Response.json({ success: true });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});