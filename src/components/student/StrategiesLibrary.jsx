import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Calculator, Pencil, Brain } from "lucide-react";

export default function StrategiesLibrary() {
  const strategies = {
    reading: [
      {
        name: "Organizadores Gráficos",
        when: "Comprensión baja",
        how: "Usar mapas conceptuales, esquemas o diagramas para estructurar la información del texto"
      },
      {
        name: "Predicción y Anticipación",
        when: "Antes de la lectura",
        how: "Realizar predicciones sobre el contenido basándose en título, imágenes y conocimientos previos"
      },
      {
        name: "Las 6 Preguntas",
        when: "Durante/después de leer",
        how: "Responder: ¿Qué? ¿Quién? ¿Cuándo? ¿Dónde? ¿Por qué? ¿Cómo?"
      }
    ],
    writing: [
      {
        name: "Planificación Pre-escritura",
        when: "Composición baja",
        how: "Realizar un dibujo o mapa mental antes de empezar a escribir el texto"
      },
      {
        name: "Diccionario Personal de Dudas",
        when: "Ortografía baja",
        how: "Crear una libreta con las palabras que el alumno suele escribir mal"
      },
      {
        name: "Dictado al Adulto",
        when: "Grafismo muy descendido",
        how: "El alumno dicta sus ideas y el psicopedagogo escribe, para evaluar solo el fondo y no la forma"
      }
    ],
    math: [
      {
        name: "Uso de Material Concreto",
        when: "Cálculo bajo",
        how: "Utilizar bloques, monedas o regletas antes de pasar al número abstracto"
      },
      {
        name: "Método de los 4 Pasos (Polya)",
        when: "Resolución baja",
        how: "1. Entender el problema, 2. Planificar, 3. Ejecutar, 4. Revisar"
      },
      {
        name: "Visualización del Problema",
        when: "Dificultad en planteamiento",
        how: "Dibujar el problema matemático antes de intentar resolver la operación"
      }
    ],
    attention: [
      {
        name: "Pausas Activas",
        when: "Atención dispersa",
        how: "Implementar pausas de movimiento cada 15-20 minutos"
      },
      {
        name: "Temporizadores Visuales",
        when: "Dificultad para sostener atención",
        how: "Usar reloj visual o timer para marcar tiempos de trabajo"
      },
      {
        name: "Técnicas de Respiración",
        when: "Regulación emocional",
        how: "Respiración 4-7-8: inhalar 4 seg, retener 7 seg, exhalar 8 seg"
      }
    ]
  };

  return (
    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-600" />
          Biblioteca de Estrategias
        </CardTitle>
        <p className="text-sm text-slate-500">Implementaciones sugeridas por área</p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="reading" className="w-full">
          <TabsList className="grid grid-cols-4 w-full">
            <TabsTrigger value="reading" className="text-xs">
              <BookOpen className="w-3 h-3 mr-1" /> Lectura
            </TabsTrigger>
            <TabsTrigger value="writing" className="text-xs">
              <Pencil className="w-3 h-3 mr-1" /> Escritura
            </TabsTrigger>
            <TabsTrigger value="math" className="text-xs">
              <Calculator className="w-3 h-3 mr-1" /> Matemáticas
            </TabsTrigger>
            <TabsTrigger value="attention" className="text-xs">
              <Brain className="w-3 h-3 mr-1" /> Atención
            </TabsTrigger>
          </TabsList>

          {Object.entries(strategies).map(([key, items]) => (
            <TabsContent key={key} value={key} className="space-y-3 mt-4">
              {items.map((strategy, i) => (
                <div key={i} className="bg-slate-50 rounded-lg p-3 border border-slate-200">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-sm text-slate-800">{strategy.name}</h4>
                    <Badge variant="outline" className="text-[10px] bg-indigo-50 text-indigo-700">
                      {strategy.when}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{strategy.how}</p>
                </div>
              ))}
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}