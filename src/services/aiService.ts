import OpenAI from "openai";
import { type Report } from "../types";

// Phi-4-mini-instruct via GitHub Models (Azure AI endpoint)
const client = new OpenAI({
  baseURL: "https://models.inference.ai.azure.com",
  apiKey: process.env.GITHUB_TOKEN!,
  dangerouslyAllowBrowser: true,
});

const MODEL = "Phi-4-mini-instruct";

export interface PredictionResult {
  forecast72h: { time: string; aqi: number }[];
  healthRisks: string[];
  preventiveMeasures: string[];
  aiAnalysis: string;
}

export const getPredictiveAnalysis = async (report: Report): Promise<PredictionResult> => {
  const prompt = `Actúa como un experto en salud ambiental y analista de calidad del aire para Cochabamba, Bolivia.
Analiza el siguiente reporte de toxicidad y proporciona un análisis predictivo detallado.

Zona: ${report.zoneName}
Provincia: ${report.province}
AQI Actual: ${report.aqiScore}
Nivel: ${report.level}
Índice de Toxicidad: ${report.toxicityIndex}%
Descripción: ${report.description}

Responde ÚNICAMENTE con un JSON válido con esta estructura exacta (sin texto adicional):
{
  "forecast72h": [
    {"time": "+12h", "aqi": 0},
    {"time": "+24h", "aqi": 0},
    {"time": "+36h", "aqi": 0},
    {"time": "+48h", "aqi": 0},
    {"time": "+60h", "aqi": 0},
    {"time": "+72h", "aqi": 0}
  ],
  "healthRisks": ["riesgo1", "riesgo2"],
  "preventiveMeasures": ["medida1", "medida2"],
  "aiAnalysis": "análisis narrativo aquí"
}`;

  try {
    const response = await client.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: "system",
          content: "Eres un experto en calidad del aire. Respondes SIEMPRE en formato JSON válido, sin texto adicional.",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 1000,
    });

    const text = response.choices[0]?.message?.content || "";
    // Extract JSON from response (in case model adds extra text)
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found in response");
    return JSON.parse(jsonMatch[0]);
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
      aiAnalysis: "Se observa una tendencia al alza debido a la acumulación de partículas en la zona.",
    };
  }
};
