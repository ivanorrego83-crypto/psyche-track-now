import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { jsPDF } from 'npm:jspdf@4.0.0';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { students, plans, filters } = await req.json();

        const doc = new jsPDF();
        doc.setLanguage("es");
        let yPos = 20;

        // Título
        doc.setFontSize(20);
        const normalizeText = (text) => {
            return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        };
        doc.text(normalizeText('Reporte de Estudiantes - PsycheTrack'), 20, yPos);
        yPos += 10;

        // Fecha del reporte
        doc.setFontSize(10);
        doc.text(normalizeText(`Generado el: ${new Date().toLocaleDateString('es-CL')}`), 20, yPos);
        yPos += 5;
        doc.text(normalizeText(`Por: ${user.full_name}`), 20, yPos);
        yPos += 15;

        // Filtros aplicados
        doc.setFontSize(12);
        doc.text(normalizeText('Filtros Aplicados:'), 20, yPos);
        yPos += 7;
        doc.setFontSize(10);
        if (filters.course !== 'all') {
            doc.text(normalizeText(`- Curso: ${filters.course}`), 25, yPos);
            yPos += 5;
        }
        if (filters.status !== 'all') {
            doc.text(normalizeText(`- Estado: ${filters.status}`), 25, yPos);
            yPos += 5;
        }
        if (filters.startDate) {
            doc.text(normalizeText(`- Desde: ${filters.startDate}`), 25, yPos);
            yPos += 5;
        }
        if (filters.endDate) {
            doc.text(normalizeText(`- Hasta: ${filters.endDate}`), 25, yPos);
            yPos += 5;
        }
        yPos += 10;

        // Resumen estadístico
        doc.setFontSize(14);
        doc.text(normalizeText('Resumen'), 20, yPos);
        yPos += 7;
        doc.setFontSize(10);
        doc.text(normalizeText(`Total de estudiantes: ${students.length}`), 25, yPos);
        yPos += 5;
        doc.text(normalizeText(`Total de planes de accion: ${plans.length}`), 25, yPos);
        yPos += 5;
        doc.text(normalizeText(`Planes activos: ${plans.filter(p => p.status === 'in_progress').length}`), 25, yPos);
        yPos += 5;
        doc.text(normalizeText(`Planes logrados: ${plans.filter(p => p.status === 'achieved').length}`), 25, yPos);
        yPos += 15;

        // Listado de estudiantes
        doc.setFontSize(14);
        doc.text(normalizeText('Detalle de Estudiantes'), 20, yPos);
        yPos += 10;

        students.forEach((student, index) => {
            if (yPos > 270) {
                doc.addPage();
                yPos = 20;
            }

            doc.setFontSize(12);
            doc.text(normalizeText(`${index + 1}. ${student.full_name}`), 20, yPos);
            yPos += 6;

            doc.setFontSize(10);
            doc.text(normalizeText(`   Curso: ${student.course || 'N/A'}`), 25, yPos);
            yPos += 5;
            doc.text(normalizeText(`   Edad: ${student.age || 'N/A'}`), 25, yPos);
            yPos += 5;
            doc.text(normalizeText(`   Estado: ${student.status || 'N/A'}`), 25, yPos);
            yPos += 5;

            // Promedio académico
            if (student.academic_performance) {
                const scores = [
                    student.academic_performance.language_s1,
                    student.academic_performance.language_s2,
                    student.academic_performance.math_s1,
                    student.academic_performance.math_s2
                ].filter(s => s != null);

                if (scores.length > 0) {
                    const avg = (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1);
                    doc.text(normalizeText(`   Promedio academico: ${avg}`), 25, yPos);
                    yPos += 5;
                }
            }

            // Planes asociados
            const studentPlans = plans.filter(p => p.student_id === student.id);
            if (studentPlans.length > 0) {
                doc.text(normalizeText(`   Planes de accion: ${studentPlans.length}`), 25, yPos);
                yPos += 5;
            }

            yPos += 5;
        });

        const pdfBytes = doc.output('arraybuffer');

        return new Response(pdfBytes, {
            status: 200,
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': 'attachment; filename=reporte_estudiantes.pdf'
            }
        });

    } catch (error) {
        console.error('Error generating PDF:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});