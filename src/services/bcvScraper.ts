export interface BcvScrapedRates {
  usd: number;
  eur: number | null;
  source: 'bcv_direct' | 'dolarapi_fallback';
  fetchedAt: string;
}

const BCV_URL = 'https://www.bcv.org.ve/';
const DOLARAPI_USD_URL = 'https://ve.dolarapi.com/v1/dolares/oficial';
const DOLARAPI_EUR_URL = 'https://ve.dolarapi.com/v1/euros/oficial';

function roundRate(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function parseVenezuelanDecimal(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s+/g, '').replace(',', '.');
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed > 0 ? roundRate(parsed) : null;
}

/**
 * Replicates the standard GitHub BCV HTML scraper logic:
 * extracts the first `<strong>` numeric value inside `<div id="dolar">` and `<div id="euro">`.
 */
export function parseBcvHtml(html: string): {
  usd: number | null;
  eur: number | null;
} {
  const extractById = (elementId: string): number | null => {
    const pattern = new RegExp(
      `id=["']${elementId}["'][\\s\\S]{0,1200}?<strong[^>]*>\\s*([0-9.,]+)\\s*<\\/strong>`,
      'i'
    );
    const match = html.match(pattern);
    if (!match?.[1]) return null;
    return parseVenezuelanDecimal(match[1]);
  };

  return {
    usd: extractById('dolar'),
    eur: extractById('euro'),
  };
}

async function fetchWithTimeout(
  url: string,
  timeoutMs = 8000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Mobile Safari/537.36',
        Accept: 'text/html,application/json',
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Scrapes official USD and EUR rates directly from `bcv.org.ve` (`#dolar` / `#euro`).
 * Automatically falls back to `ve.dolarapi.com` if BCV's TLS certificate or CORS blocks direct fetch.
 */
export async function fetchBcvRates(): Promise<BcvScrapedRates> {
  // 1. Primary: Direct BCV HTML scraping
  try {
    const response = await fetchWithTimeout(BCV_URL, 7000);
    if (response.ok) {
      const html = await response.text();
      const { usd, eur } = parseBcvHtml(html);
      if (usd !== null) {
        return {
          usd,
          eur,
          source: 'bcv_direct',
          fetchedAt: new Date().toISOString(),
        };
      }
    }
  } catch {
    // Proceed to resilient public fallback
  }

  // 2. Fallback: ve.dolarapi.com (official BCV USD & EUR mirror)
  const [usdRes, eurRes] = await Promise.all([
    fetchWithTimeout(DOLARAPI_USD_URL, 8000),
    fetchWithTimeout(DOLARAPI_EUR_URL, 8000).catch(() => null),
  ]);

  if (!usdRes.ok) {
    throw new Error(
      'No se pudo obtener la tasa BCV. Verifica tu conexión o ingrésala manualmente.'
    );
  }

  const usdJson = (await usdRes.json()) as { promedio?: number };
  const usd =
    typeof usdJson.promedio === 'number' && usdJson.promedio > 0
      ? roundRate(usdJson.promedio)
      : null;

  if (usd === null) {
    throw new Error('Respuesta inválida al consultar la tasa oficial BCV.');
  }

  let eur: number | null = null;
  if (eurRes && eurRes.ok) {
    try {
      const eurJson = (await eurRes.json()) as { promedio?: number };
      if (typeof eurJson.promedio === 'number' && eurJson.promedio > 0) {
        eur = roundRate(eurJson.promedio);
      }
    } catch {
      eur = null;
    }
  }

  return {
    usd,
    eur,
    source: 'dolarapi_fallback',
    fetchedAt: new Date().toISOString(),
  };
}
