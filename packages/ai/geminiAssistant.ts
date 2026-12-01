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

const GEMINI_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash-lite',
] as const;

/**
 * Calls Google Gemini API directly with the user's API key (BYOK),
 * automatically falling back across active Flash models.
 */
export async function askAmeliaGemini(
  apiKey: string,
  userMessage: string,
  context: AmeliaAiFinancialContext,
  history: ChatMessage[] = []
): Promise<string> {
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    throw new Error('Configura tu API Key de Google Gemini en Ajustes.');
  }

  const walletLines = context.wallets
    .map((w) => `- ${w.name}: ${w.balance.toFixed(2)} ${w.currency}`)
    .join('\n');

  const systemPrompt = [
    'Eres Amelia, una asistente financiera personal y de emprendimiento diseñada para economías multimoneda en Venezuela y Latinoamérica.',
    'Responde siempre en español claro, empático, conciso y accionable (máximo 4-5 líneas o viñetas cortas).',
    'Contexto financiero actual del usuario:',
    `- Patrimonio neto estimado: $${context.totalNetWorthUSD.toFixed(2)} USD`,
    `- Tasa BCV: Bs. ${context.bcvRate.toFixed(2)} / USD | Tasa personalizada: Bs. ${context.customRate.toFixed(2)} / USD`,
    `- Flujo del mes: Ingresos $${context.monthlyIncomeUSD.toFixed(2)} USD | Gastos $${context.monthlyExpenseUSD.toFixed(2)} USD`,
    `- Metas activas: ${context.activeGoalsCount}`,
    context.todaySalesUSD !== undefined
      ? `- Ventas POS hoy: $${context.todaySalesUSD.toFixed(2)} USD`
      : '',
    'Billeteras:',
    walletLines,
  ]
    .filter(Boolean)
    .join('\n');

  const contents = [
    ...history.slice(-6).map((m) => ({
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
      temperature: 0.4,
      maxOutputTokens: 450,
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
      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (reply) return reply;
    }

    const errBody = await response.text().catch(() => '');
    lastError = `Error de Gemini API (${response.status} en ${model}): ${errBody.slice(0, 140) || 'verifica tu API key.'}`;

    // Only try fallback model on 404 (model unavailable) or 429 (quota)
    if (response.status !== 404 && response.status !== 429) {
      break;
    }
  }

  throw new Error(lastError);
}
