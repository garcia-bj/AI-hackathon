import { GoogleGenAI, Type } from "@google/genai";
import { type Report } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export interface PredictionResult {
  forecast72h: { time: string; aqi: number }[];
  healthRisks: string[];
  preventiveMeasures: string[];
  aiAnalysis: string;
}

export const getPredictiveAnalysis = async (report: Report): Promise<PredictionResult> => {
  const prompt = `
    Actúa como un experto en salud ambiental y analista de calidad del aire para Cochabamba, Bolivia.
    Analiza el siguiente reporte de toxicidad y proporciona un análisis predictivo detallado.
    
    Zona: ${report.zoneName}
    Provincia: ${report.province}
    AQI Actual: ${report.aqiScore}
    Nivel: ${report.level}
    Índice de Toxicidad: ${report.toxicityIndex}%
    Descripción: ${report.description}
    
    Genera una respuesta en JSON que incluya:
    1. Un pronóstico de AQI para las próximas 72 horas (en intervalos de 12h).
    2. Riesgos específicos para la salud basados en estos niveles.
    3. Medidas preventivas concretas para la población de esta zona.
    4. Un breve análisis narrativo de la tendencia esperada.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            forecast72h: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  time: { type: Type.STRING },
                  aqi: { type: Type.NUMBER }
                },
                required: ["time", "aqi"]
              }
            },
            healthRisks: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            preventiveMeasures: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            aiAnalysis: { type: Type.STRING }
          },
          required: ["forecast72h", "healthRisks", "preventiveMeasures", "aiAnalysis"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error fetching AI analysis:", error);
    // Fallback data if AI fails
    return {
      forecast72h: [
        { time: "+12h", aqi: report.aqiScore + 5 },
        { time: "+24h", aqi: report.aqiScore + 10 },
        { time: "+36h", aqi: report.aqiScore + 8 },
        { time: "+48h", aqi: report.aqiScore + 15 },
        { time: "+60h", aqi: report.aqiScore + 12 },
        { time: "+72h", aqi: report.aqiScore + 20 },
      ],
      healthRisks: ["Irritación ocular", "Dificultad respiratoria en grupos sensibles"],
      preventiveMeasures: ["Usar mascarilla N95", "Evitar ejercicio al aire libre"],
      aiAnalysis: "Se observa una tendencia al alza debido a la acumulación de partículas en la zona."
    };
  }
};
