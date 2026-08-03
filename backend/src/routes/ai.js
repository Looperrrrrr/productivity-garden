import { Router } from 'express';
import { GoogleGenAI } from '@google/genai';

const router = Router();

const SYSTEM_PROMPT = `Eres el Jardinero IA de Productivity Garden: un experto en productividad gamificada.
Tu trabajo es tomar una meta a 3 meses del usuario y desglosarla en semillas accionables.

Reglas:
- Responde ÚNICAMENTE con JSON puro válido. Sin markdown, sin bloques \`\`\`, sin texto adicional.
- Usa español claro y motivador.
- Las submetas deben ser lógicas, progresivas y alcanzables en ~3 meses.
- Las tareas diarias deben ser acciones concretas de 15–45 minutos para empezar HOY.
- Inventa una planta estilo Pokémon que encaje con un jardín digital y con la meta del usuario.

Estructura EXACTA del JSON de respuesta:
{
  "subgoals": ["string", "string", "string"],
  "dailyTasks": ["string", "string", "string"],
  "rewardPlant": {
    "name": "string",
    "rarity": "Common" | "Rare" | "Epic",
    "points": <número entero entre 10 y 50>
  }
}

Constraints:
- subgoals: exactamente 3 strings.
- dailyTasks: exactamente 3 strings.
- rewardPlant.rarity: solo "Common", "Rare" o "Epic".
- rewardPlant.points: entero aleatorio entre 10 y 50 (inclusive).`;

/**
 * POST /api/ai/breakdown
 * Body: { "goal": "Aprender React en 3 meses" }
 */
router.post('/breakdown', async (req, res) => {
  const { goal } = req.body;

  if (!goal || typeof goal !== 'string' || !goal.trim()) {
    return res.status(400).json({
      error: 'Se requiere "goal" (string no vacío) en el body',
    });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({
      error: 'GEMINI_API_KEY no está configurada en el servidor',
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Meta a 3 meses del usuario:\n${goal.trim()}`,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: 'application/json',
        temperature: 0.8,
      },
    });

    const rawText = response.text?.trim();

    if (!rawText) {
      return res.status(502).json({
        error: 'Gemini no devolvió contenido',
      });
    }

    let plan;
    try {
      plan = JSON.parse(rawText);
    } catch {
      return res.status(502).json({
        error: 'La respuesta de Gemini no es JSON válido',
        raw: rawText,
      });
    }

    const isValid =
      Array.isArray(plan.subgoals) &&
      plan.subgoals.length === 3 &&
      plan.subgoals.every((s) => typeof s === 'string') &&
      Array.isArray(plan.dailyTasks) &&
      plan.dailyTasks.length === 3 &&
      plan.dailyTasks.every((s) => typeof s === 'string') &&
      plan.rewardPlant &&
      typeof plan.rewardPlant.name === 'string' &&
      ['Common', 'Rare', 'Epic'].includes(plan.rewardPlant.rarity) &&
      Number.isInteger(plan.rewardPlant.points) &&
      plan.rewardPlant.points >= 10 &&
      plan.rewardPlant.points <= 50;

    if (!isValid) {
      return res.status(502).json({
        error: 'La respuesta de Gemini no cumple el esquema esperado',
        data: plan,
      });
    }

    return res.status(200).json({
      message: 'Plan generado con éxito',
      data: plan,
    });
  } catch (err) {
    console.error('Error en /api/ai/breakdown:', err);

    const status = err.status ?? err.statusCode ?? 500;
    return res.status(typeof status === 'number' ? status : 500).json({
      error: 'Error al generar el plan con Gemini',
      details: err.message ?? String(err),
    });
  }
});

export default router;
