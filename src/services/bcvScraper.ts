export interface BcvScrapedRates {
  usd: number;
  eur: number | null;
  source: 'dolarapi_bcv' | 'bcv_direct';
  fetchedAt: string;
}

const BCV_URL = 'https://www.bcv.org.ve/';
const DOLARAPI_USD_URL = 'https://ve.dolarapi.com/v1/dolares/oficial';
const DOLARAPI_EUR_URL = 'https://ve.dolarapi.com/v1/euros/oficial';

function roundRate(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function parseVenezuelanDecimal(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s+/g, '').replace(/\./g, '').replace(',', '.');
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed > 0 ? roundRate(parsed) : null;
}

/**
 * Extracts the first `<strong>` numeric value inside `<div id="dolar">` and `<div id="euro">`
 * from `bcv.org.ve` HTML.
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
        Accept: 'application/json, text/html',
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetches official BCV USD & EUR rates.
 * Uses `ve.dolarapi.com` (official BCV mirror with valid TLS + CORS) first
 * because `bcv.org.ve` frequently fails TLS verification (`UNABLE_TO_VERIFY_LEAF_SIGNATURE`)
 * and blocks browser CORS, with direct `bcv.org.ve` HTML scraping as fallback.
 */
export async function fetchBcvRates(): Promise<BcvScrapedRates> {
  // 1. Primary: Official BCV mirror via ve.dolarapi.com (valid TLS + CORS)
  try {
    const [usdRes, eurRes] = await Promise.all([
      fetchWithTimeout(DOLARAPI_USD_URL, 7000),
      fetchWithTimeout(DOLARAPI_EUR_URL, 7000).catch(() => null),
    ]);

    if (usdRes.ok) {
      const usdJson = (await usdRes.json()) as {
        promedio?: number;
        fechaActualizacion?: string;
      };
      const usd =
        typeof usdJson.promedio === 'number' && usdJson.promedio > 0
          ? roundRate(usdJson.promedio)
          : null;

      if (usd !== null) {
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
          source: 'dolarapi_bcv',
          fetchedAt: usdJson.fechaActualizacion ?? new Date().toISOString(),
        };
      }
    }
  } catch {
    // Fall through to direct BCV HTML scraping
  }

  // 2. Fallback: Direct BCV HTML scraping
  const response = await fetchWithTimeout(BCV_URL, 8000);
  if (!response.ok) {
    throw new Error(
      'No se pudo obtener la tasa BCV. Verifica tu conexión o ingrésala manualmente.'
    );
  }

  const html = await response.text();
  const { usd, eur } = parseBcvHtml(html);
  if (usd === null) {
    throw new Error('No se encontraron los selectores #dolar/#euro en bcv.org.ve.');
  }

  return {
    usd,
    eur,
    source: 'bcv_direct',
    fetchedAt: new Date().toISOString(),
  };
}
