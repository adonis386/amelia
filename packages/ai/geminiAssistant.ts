export interface AmeliaAiFinancialContext {
  totalNetWorthUSD: number;
  bcvRate: number;
  customRate: number;
  wallets: { name: string; currency: string; balance: number }[];
  monthlyIncomeUSD: number;
  monthlyExpenseUSD: number;
  activeGoalsCount: number;
  todaySalesUSD?: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export type AmeliaAiAction =
  | {
      type: 'add_transaction';
      txType: 'income' | 'expense';
      amount: number;
      currency: 'USD' | 'VES' | 'USDT';
      walletName?: string;
      category: string;
      note: string;
    }
  | {
      type: 'create_goal';
      title: string;
      targetUsd: number;
    }
  | {
      type: 'add_recurring';
      title: string;
      amount: number;
      kind: 'subscription' | 'fixed_bill';
      dueDay: number;
    };

export interface AmeliaAiResponse {
  reply: string;
  action?: AmeliaAiAction;
}

const GEMINI_MODELS = [
  'gemini-4-hydrogen',
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash-lite',
] as const;

function parseAgentResponse(rawText: string): AmeliaAiResponse {
  const match = rawText.match(
    /<AMELIA_ACTION>\s*([\s\S]*?)\s*<\/AMELIA_ACTION>/i
  );
  if (!match?.[1]) {
    return { reply: rawText.trim() };
  }

  const cleanReply = rawText
    .replace(/<AMELIA_ACTION>[\s\S]*?<\/AMELIA_ACTION>/gi, '')
    .trim();

  try {
    const parsed = JSON.parse(match[1]) as AmeliaAiAction;
    if (parsed && typeof parsed.type === 'string') {
      return {
        reply: cleanReply || '¡Listo! Acción registrada en tus finanzas.',
        action: parsed,
      };
    }
  } catch {
    // Fallback to plain reply if JSON is malformed
  }

  return { reply: cleanReply || rawText.trim() };
}

/**
 * Calls Google Gemini API with BYOK API key and supports Agent Actions
 * (recording transactions, creating goals, adding subscriptions/bills).
 */
export async function askAmeliaGemini(
  apiKey: string,
  userMessage: string,
  context: AmeliaAiFinancialContext,
  history: ChatMessage[] = []
): Promise<AmeliaAiResponse> {
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    throw new Error('Configura tu API Key de Google Gemini en Ajustes.');
  }

  const walletLines = context.wallets
    .map((w) => `- ${w.name}: ${w.balance.toFixed(2)} ${w.currency}`)
    .join('\n');

  const systemPrompt = [
    'Eres Amelia, una asistente financiera agéntica para economías multimoneda (Venezuela y LatAm).',
    'Responde siempre en español claro, empático y conciso (máximo 4 líneas).',
    'Contexto financiero actual del usuario:',
    `- Patrimonio neto estimado: $${context.totalNetWorthUSD.toFixed(2)} USD`,
    `- Tasa BCV: Bs. ${context.bcvRate.toFixed(2)} / USD | Personalizada: Bs. ${context.customRate.toFixed(2)} / USD`,
    `- Flujo del mes: Ingresos $${context.monthlyIncomeUSD.toFixed(2)} USD | Gastos $${context.monthlyExpenseUSD.toFixed(2)} USD`,
    `- Metas activas: ${context.activeGoalsCount}`,
    context.todaySalesUSD !== undefined
      ? `- Ventas POS hoy: $${context.todaySalesUSD.toFixed(2)} USD`
      : '',
    'Billeteras:',
    walletLines,
    '',
    'ACCIONES DISPONIBLES: Si el usuario te pide registrar un gasto, ingreso/ganancia/sueldo, crear una meta o agregar una suscripción/pago fijo, confirma en texto corto y agrega AL FINAL exactamente un bloque XML con JSON válido:',
    '1) Gasto o ingreso: <AMELIA_ACTION>{"type":"add_transaction","txType":"expense|income","amount":15,"currency":"USD|VES|USDT","walletName":"nombre exacto de la billetera (ej. BDT, BDV, Efectivo USD)","category":"Comida|Sueldo|Ganancia de servicio|Servicios|Transporte|Otro","note":"detalle corto"}</AMELIA_ACTION>',
    '2) Crear meta: <AMELIA_ACTION>{"type":"create_goal","title":"Nombre meta","targetUsd":500}</AMELIA_ACTION>',
    '3) Suscripción/pago fijo: <AMELIA_ACTION>{"type":"add_recurring","title":"Netflix","amount":7.99,"kind":"subscription|fixed_bill","dueDay":15}</AMELIA_ACTION>',
    'Si el usuario solo hace una pregunta o pide consejo, NO incluyas <AMELIA_ACTION>.',
  ]
    .filter(Boolean)
    .join('\n');

  const contents = [
    ...history.slice(-4).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.text }],
    })),
    {
      role: 'user',
      parts: [{ text: userMessage }],
    },
  ];

  const payload = JSON.stringify({
    system_instruction: { parts: [{ text: systemPrompt }] },
    contents,
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 220,
    },
  });

  let lastError = 'No se pudo conectar con Gemini API.';

  for (const model of GEMINI_MODELS) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(cleanKey)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
    });

    if (response.ok) {
      const data = (await response.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };
      const rawReply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (rawReply) return parseAgentResponse(rawReply);
    }

    const errBody = await response.text().catch(() => '');
    lastError = `Error de Gemini API (${response.status} en ${model}): ${errBody.slice(0, 140) || 'verifica tu API key.'}`;

    // Fall back to next model on 404 (unavailable), 429 (quota), or 5xx (503 high demand)
    if (
      response.status !== 404 &&
      response.status !== 429 &&
      response.status < 500
    ) {
      break;
    }
  }

  throw new Error(lastError);
}
