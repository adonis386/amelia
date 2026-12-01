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

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

/**
 * Calls Google Gemini 2.5 Flash directly with the user's API key (BYOK)
 * and injects a concise snapshot of Amelia's financial state.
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

  const response = await fetch(
    `${GEMINI_ENDPOINT}?key=${encodeURIComponent(cleanKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 450,
        },
      }),
    }
  );

  if (!response.ok) {
    const errBody = await response.text().catch(() => '');
    throw new Error(
      `Error de Gemini API (${response.status}): ${errBody.slice(0, 140) || 'verifica tu API key.'}`
    );
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!reply) {
    throw new Error('Gemini no devolvió respuesta. Intenta de nuevo.');
  }
  return reply;
}
