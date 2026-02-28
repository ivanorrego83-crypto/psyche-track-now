import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { jsPDF } from 'npm:jspdf@4.0.0';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { result, student } = await req.json();

        const doc = new jsPDF();
        doc.setLanguage("es");
        const normalizeText = (text) => {
            return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        };
        let yPos = 20;

        // Header
        doc.setFontSize(22);
        doc.text(normalizeText('Informe Evalua - PsycheTrack'), 20, yPos);
        yPos += 15;

        // Información del estudiante
        doc.setFontSize(16);
        doc.text(normalizeText('Datos del Estudiante'), 20, yPos);
        yPos += 8;

        doc.setFontSize(11);
        doc.text(normalizeText(`Nombre: ${student.full_name}`), 25, yPos);
        yPos += 6;
        doc.text(normalizeText(`Curso: ${student.course}`), 25, yPos);
        yPos += 6;
        doc.text(normalizeText(`Edad: ${student.age || 'N/A'}`), 25, yPos);
        yPos += 12;

        // Información de la evaluación
        doc.setFontSize(16);
        doc.text(normalizeText('Datos de la Evaluacion'), 20, yPos);
        yPos += 8;

        doc.setFontSize(11);
        doc.text(normalizeText(`Version: ${result.evalua_version}`), 25, yPos);
        yPos += 6;
        doc.text(normalizeText(`Fecha de Aplicacion: ${new Date(result.application_date).toLocaleDateString('es-CL')}`), 25, yPos);
        yPos += 6;
        if (result.evaluator_name) {
            doc.text(normalizeText(`Evaluador: ${result.evaluator_name}`), 25, yPos);
            yPos += 6;
        }
        yPos += 8;

        // Función para calcular nivel de desempeño
        const getPerformanceLevel = (percentile) => {
            if (percentile >= 75) return 'Alto';
            if (percentile >= 50) return 'Medio-Alto';
            if (percentile >= 25) return 'Medio-Bajo';
            return 'Bajo';
        };

        // Resultados Cognitivos
        if (result.cognitive_results) {
            doc.setFontSize(14);
            doc.text(normalizeText('Capacidad Cognitiva'), 20, yPos);
            yPos += 7;

            doc.setFontSize(10);
            const cognitive = result.cognitive_results;
            const cogAvg = Math.round((cognitive.attention + cognitive.reasoning + cognitive.perceptual_org) / 3);

            doc.text(normalizeText(`Atencion-Concentracion: ${cognitive.attention} (${getPerformanceLevel(cognitive.attention)})`), 25, yPos);
            yPos += 5;
            doc.text(normalizeText(`Razonamiento: ${cognitive.reasoning} (${getPerformanceLevel(cognitive.reasoning)})`), 25, yPos);
            yPos += 5;
            doc.text(normalizeText(`Organizacion Perceptiva: ${cognitive.perceptual_org} (${getPerformanceLevel(cognitive.perceptual_org)})`), 25, yPos);
            yPos += 5;
            doc.setFontSize(11);
            doc.text(normalizeText(`Promedio Cognitivo: ${cogAvg} (${getPerformanceLevel(cogAvg)})`), 25, yPos);
            yPos += 10;
        }

        // Resultados de Lectura
        if (result.reading_results) {
            doc.setFontSize(14);
            doc.text(normalizeText('Lectura'), 20, yPos);
            yPos += 7;

            doc.setFontSize(10);
            const reading = result.reading_results;
            const readAvg = Math.round((reading.comprehension + reading.accuracy + reading.speed) / 3);

            doc.text(normalizeText(`Comprension Lectora: ${reading.comprehension} (${getPerformanceLevel(reading.comprehension)})`), 25, yPos);
            yPos += 5;
            doc.text(normalizeText(`Exactitud Lectora: ${reading.accuracy} (${getPerformanceLevel(reading.accuracy)})`), 25, yPos);
            yPos += 5;
            doc.text(normalizeText(`Velocidad Lectora: ${reading.speed} (${getPerformanceLevel(reading.speed)})`), 25, yPos);
            yPos += 5;
            doc.setFontSize(11);
            doc.text(normalizeText(`Promedio Lectura: ${readAvg} (${getPerformanceLevel(readAvg)})`), 25, yPos);
            yPos += 10;
        }

        if (yPos > 250) {
            doc.addPage();
            yPos = 20;
        }

        // Resultados de Escritura
        if (result.writing_results) {
            doc.setFontSize(14);
            doc.text(normalizeText('Escritura'), 20, yPos);
            yPos += 7;

            doc.setFontSize(10);
            const writing = result.writing_results;
            const writeAvg = Math.round(Object.values(writing).reduce((a, b) => a + b, 0) / Object.values(writing).length);

            doc.text(normalizeText(`Ortografia Fonetica: ${writing.phonetic_spelling} (${getPerformanceLevel(writing.phonetic_spelling)})`), 25, yPos);
            yPos += 5;
            if (writing.visual_spelling) {
                doc.text(normalizeText(`Ortografia Visual: ${writing.visual_spelling} (${getPerformanceLevel(writing.visual_spelling)})`), 25, yPos);
                yPos += 5;
            }
            doc.text(normalizeText(`Grafismo: ${writing.graphism} (${getPerformanceLevel(writing.graphism)})`), 25, yPos);
            yPos += 5;
            doc.text(normalizeText(`Expresion Escrita: ${writing.composition} (${getPerformanceLevel(writing.composition)})`), 25, yPos);
            yPos += 5;
            doc.setFontSize(11);
            doc.text(normalizeText(`Promedio Escritura: ${writeAvg} (${getPerformanceLevel(writeAvg)})`), 25, yPos);
            yPos += 10;
        }

        // Resultados de Matemáticas
        if (result.math_results) {
            doc.setFontSize(14);
            doc.text(normalizeText('Matematicas'), 20, yPos);
            yPos += 7;

            doc.setFontSize(10);
            const math = result.math_results;
            const mathAvg = Math.round((math.calculation + math.problem_solving) / 2);

            doc.text(normalizeText(`Calculo y Numeracion: ${math.calculation} (${getPerformanceLevel(math.calculation)})`), 25, yPos);
            yPos += 5;
            doc.text(normalizeText(`Resolucion de Problemas: ${math.problem_solving} (${getPerformanceLevel(math.problem_solving)})`), 25, yPos);
            yPos += 5;
            doc.setFontSize(11);
            doc.text(normalizeText(`Promedio Matematicas: ${mathAvg} (${getPerformanceLevel(mathAvg)})`), 25, yPos);
            yPos += 10;
        }

        // Observaciones
        if (result.observations) {
            if (yPos > 220) {
                doc.addPage();
                yPos = 20;
            }

            doc.setFontSize(14);
            doc.text(normalizeText('Observaciones'), 20, yPos);
            yPos += 7;

            doc.setFontSize(10);
            const lines = doc.splitTextToSize(normalizeText(result.observations), 170);
            doc.text(lines, 25, yPos);
            yPos += lines.length * 5 + 10;
        }

        // Footer
        if (yPos > 260) {
            doc.addPage();
            yPos = 20;
        }
        doc.setFontSize(9);
        doc.text(normalizeText(`Informe generado el ${new Date().toLocaleDateString('es-CL')} por ${user.full_name}`), 20, yPos);

        const pdfBytes = doc.output('arraybuffer');

        return new Response(pdfBytes, {
            status: 200,
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename=evalua_${student.full_name}_${result.application_date}.pdf`
            }
        });

    } catch (error) {
        console.error('Error generating Evalúa report:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});