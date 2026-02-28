// Análisis automatizado de estudiantes basado en Evalúa y rendimiento académico

export function analyzeStudent(student) {
  const alerts = [];
  const recommendations = [];

  const evalua_cognitive = student.evalua_cognitive || {};
  const evalua_reading = student.evalua_reading || {};
  const evalua_writing = student.evalua_writing || {};
  const evalua_math = student.evalua_math || {};
  const performance = student.academic_performance || {};

  // Análisis de Lectura
  if (evalua_reading.comprehension && evalua_reading.comprehension < 25) {
    if (performance.language_s1 && performance.language_s1 < 5.0) {
      alerts.push({
        type: "critical",
        area: "Lectoescritura",
        message: "🔴 Prioridad de Intervención: Evalúa bajo (PC<25) + Nota sumativa baja (<5.0)"
      });
      recommendations.push("Intervención en comprensión lectora con estrategias de inferencia y vocabulario");
    }
  }

  // Análisis de Matemáticas - Capacidad vs Rendimiento
  if (evalua_cognitive.reasoning && evalua_cognitive.reasoning > 60) {
    if (performance.math_s1 && performance.math_s1 < 5.0) {
      alerts.push({
        type: "warning",
        area: "Matemáticas",
        message: "🟡 Fortaleza Cognitiva no aprovechada: Buen razonamiento pero bajo rendimiento matemático"
      });
      recommendations.push("Problema no es de capacidad. Revisar motivación, metodología o factores emocionales");
    }
  }

  // Análisis de Matemáticas - Bajo rendimiento generalizado
  if (evalua_math.calculation && evalua_math.calculation < 25) {
    if (performance.math_s1 && performance.math_s1 < 5.0) {
      alerts.push({
        type: "critical",
        area: "Cálculo",
        message: "🔴 Prioridad de Intervención: Evalúa bajo en cálculo + Nota sumativa baja"
      });
      recommendations.push("Refuerzo en operaciones básicas y cálculo mental");
    }
  }

  // Análisis de Atención
  if (evalua_cognitive.attention && evalua_cognitive.attention < 25) {
    alerts.push({
      type: "warning",
      area: "Atención",
      message: "🟡 Dificultad atencional detectada (PC<25) - Puede afectar múltiples áreas"
    });
    recommendations.push("Implementar estrategias de autorregulación y técnicas de atención sostenida");
  }

  // Análisis de Evolución (Semestre 1 vs Semestre 2)
  if (performance.language_s1 && performance.language_s2) {
    const langEvolution = performance.language_s2 - performance.language_s1;
    if (langEvolution > 0.5) {
      alerts.push({
        type: "success",
        area: "Lenguaje",
        message: `🟢 Progreso significativo en Lenguaje: +${langEvolution.toFixed(1)} puntos`
      });
    } else if (langEvolution < -0.3) {
      alerts.push({
        type: "warning",
        area: "Lenguaje",
        message: `🟡 Retroceso en Lenguaje: ${langEvolution.toFixed(1)} puntos`
      });
    }
  }

  if (performance.math_s1 && performance.math_s2) {
    const mathEvolution = performance.math_s2 - performance.math_s1;
    if (mathEvolution > 0.5) {
      alerts.push({
        type: "success",
        area: "Matemáticas",
        message: `🟢 Progreso significativo en Matemáticas: +${mathEvolution.toFixed(1)} puntos`
      });
    } else if (mathEvolution < -0.3) {
      alerts.push({
        type: "warning",
        area: "Matemáticas",
        message: `🟡 Retroceso en Matemáticas: ${mathEvolution.toFixed(1)} puntos`
      });
    }
  }

  // Fortalezas consolidadas
  const strengths = [];
  if (evalua_reading.comprehension && evalua_reading.comprehension > 75) {
    strengths.push("Comprensión Lectora");
  }
  if (evalua_cognitive.reasoning && evalua_cognitive.reasoning > 75) {
    strengths.push("Razonamiento");
  }
  if (evalua_math.problem_solving && evalua_math.problem_solving > 75) {
    strengths.push("Resolución de Problemas");
  }

  if (strengths.length > 0) {
    alerts.push({
      type: "success",
      area: "Fortalezas",
      message: `🟢 Fortalezas consolidadas: ${strengths.join(", ")}`
    });
  }

  return { alerts, recommendations };
}

// Calcular semáforo general del estudiante
export function getStudentTrafficLight(student) {
  const { alerts } = analyzeStudent(student);
  
  const criticalCount = alerts.filter(a => a.type === "critical").length;
  const warningCount = alerts.filter(a => a.type === "warning").length;
  const successCount = alerts.filter(a => a.type === "success").length;

  if (criticalCount > 0) return "red";
  if (warningCount > successCount) return "yellow";
  return "green";
}