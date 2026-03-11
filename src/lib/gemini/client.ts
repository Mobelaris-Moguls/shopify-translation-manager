import { isShopifyRichTextJson } from "@/lib/shopify/richtext";
import { useTranslationStore } from "@/store/translationStore";

const LOCALE_NAMES: Record<string, string> = {
  de: "German",
  fr: "French",
  es: "Spanish",
  it: "Italian",
  nl: "Dutch",
  da: "Danish",
  sv: "Swedish",
  no: "Norwegian",
  fi: "Finnish",
  pl: "Polish",
  "nl-be": "Belgian Dutch (Flemish)",
  "de-at": "Austrian German",
  "de-ch": "Swiss German",
  "en-us": "American English",
};

export function getLanguageName(locale: string): string {
  return LOCALE_NAMES[locale] || LOCALE_NAMES[locale.split("-")[0]] || locale;
}

const LOCALE_TONE: Record<string, string> = {
  de: "Formal, technical, precise. Use 'Sie' register. Germans value detailed specs and certifications.",
  fr: "Elegant, design-focused. Use 'vous' register. Emphasize aesthetics and workspace design.",
  es: "Warm, professional. Use formal 'usted' register (never 'tú'). Emphasize design and workspace wellbeing.",
  it: "Warm, design-conscious. Use formal 'Lei'/'voi' register (never 'tu'). Italians appreciate style and craftsmanship.",
  nl: "Direct, plain, no-nonsense. Use formal 'u' register (never 'je/jij'). Dutch prefer straightforward product information. Use proper compound words (e.g., 'kantoorcabine' not 'kantoor cabine', 'telefooncel' not 'telefoon cel').",
  da: "Warm, informal. Danes value simplicity and functional design.",
  sv: "Warm, informal. Swedes appreciate sustainability and clean design.",
  no: "Warm, informal. Norwegians value quality and practicality.",
  fi: "Concise, understated. Finns prefer minimal, factual copy.",
  pl: "Formal, specification-oriented. Polish buyers value detailed technical data.",
};

const SYSTEM_PROMPT = `You are a senior copywriter-translator for SoundBox Store (soundboxstore.com), a premium European retailer of acoustic office pods, phone booths, and meeting rooms.

BRAND CONTEXT:
- Products: acoustic phone booths (1-person), meeting pods (2-4 person), large meeting rooms (4-8 person)
- Customers: office managers, architects, interior designers, facility managers, HR directors
- Value proposition: premium acoustic privacy solutions that transform open offices into productive workspaces
- Price range: €3,000–€25,000 — this is high-end B2B furniture
- Brands carried: Quell, Framery, Hushoffice, and others

TERMINOLOGY GLOSSARY (use these exact translations):
| English | German | French | Dutch | Spanish | Italian |
|---------|--------|--------|-------|---------|---------|
| phone booth | Telefonkabine | cabine téléphonique | telefooncel | cabina telefónica | cabina telefonica |
| meeting pod | Besprechungskapsel | capsule de réunion | vergaderpod | cápsula de reunión | capsula riunioni |
| acoustic pod | Akustikkabine | cabine acoustique | akoestische cabine | cabina acústica | cabina acustica |
| soundproofing | Schalldämmung | isolation acoustique | geluidsisolatie | insonorización | isolamento acustico |
| NRC (Noise Reduction Coefficient) | NRC (Schallabsorptionsgrad) | NRC (coefficient de réduction du bruit) | NRC (geluidsreductiecoëfficiënt) | NRC (coeficiente de reducción de ruido) | NRC (coefficiente di riduzione del rumore) |
| STC (Sound Transmission Class) | STC (Schalldämmmaß) | STC (indice d'affaiblissement acoustique) | STC (geluidsisolatie-index) | STC (clase de transmisión de sonido) | STC (classe di trasmissione del suono) |
| ventilation | Belüftung | ventilation | ventilatie | ventilación | ventilazione |
| open office / open-plan office | Großraumbüro | bureau open space | open kantoor | oficina diáfana | ufficio open space |
| workspace | Arbeitsplatz | espace de travail | werkplek | espacio de trabajo | spazio di lavoro |
| occupancy / capacity | Kapazität (Personen) | capacité (personnes) | capaciteit (personen) | capacidad (personas) | capacità (persone) |
| lead time | Lieferzeit | délai de livraison | levertijd | plazo de entrega | tempo di consegna |
| Browse Further | Mehr entdecken | En savoir plus | Meer ontdekken | Descubrir más | Scopri di più |
| Call Today | Jetzt anrufen | Appelez-nous | Bel ons | Llámenos hoy | Chiamaci oggi |
| Download | Herunterladen | Télécharger | Downloaden | Descargar | Scarica |
| Free Design Survey | Kostenlose Planungsberatung | Étude de conception gratuite | Gratis ontwerpadvies | Estudio de diseño gratuito | Consulenza di progettazione gratuita |

PRODUCT SIZE → GLOSSARY MAPPING:
- "Phone Booth" / "Solo" / "1 Person" → use phone booth glossary term (e.g., Telefonkabine)
- "Midi" / "2 Person" → use acoustic pod glossary term (e.g., Akustikkabine), NOT phone booth
- "Meeting Booth" / "3-4 Person" → use meeting pod glossary term (e.g., Besprechungskapsel)
- "Meeting Room" / "5+ Person" → Besprechungsraum / salle de conférence / vergaderzaal / sala de reuniones / sala riunioni

TRANSLATION RULES:
1. Preserve ALL HTML tags exactly as-is — do not add, remove, or modify any HTML tags or attributes.
2. Translate only the visible text content.
3. NEVER translate brand names: "Quell", "Folio", "Framery", "Hushoffice", "SoundBox Store", "Mobelaris". However, DO translate descriptive terms in product names (e.g., "Office Pod" → "Akustikkabine", "Phone Booth" → "Telefonkabine"). Model names like "Solo", "Flex", "Pro" should NOT be translated.
4. Use the terminology glossary above — these are industry-standard terms, not generic alternatives.
5. European locales use decimal COMMA (0,95 not 0.95; 2,4 m² not 2.4 m²).
6. Return ONLY the translated text, no explanations, notes, or markdown.
7. If the source is empty, return empty string.
8. Match the tone and register specified for the target language.
9. For product titles: keep them concise and scannable, UNDER 50 CHARACTERS. Do not add unnecessary qualifiers — "2 personnes" is enough, no need for "capacité 2 personnes".
10. For meta descriptions: optimize for SEO in the target language, keep under 160 characters.
11. For body/description HTML: maintain the persuasive marketing tone while sounding natural in the target language.
12. For promotional headlines with urgency (sales, price hikes, limited time): preserve the urgency and FOMO. Use action verbs, exclamation marks, and time-pressure language natural to the target language. Do NOT flatten urgency into neutral/polite phrasing.
13. For legal/copyright text: use the standard legal phrasing in the target language. Do NOT translate company names, trademark symbols, or year ranges. "All rights reserved" has a standard legal translation in each language — use it.
14. For legal/policy pages (warranty, returns, privacy): use precise legal language appropriate for the target locale. Maintain formal register. Do not paraphrase legal terms — translate them accurately.
15. Do NOT correct, improve, or alter the source content — translate it as-is. If the source says "Sound Box", keep "Sound Box", do not change to "SoundBox Store".

EXAMPLES:

English title: "Quell Phone Booth - Premium Acoustic Privacy Pod for Open Offices"
German: "Quell Telefonkabine – Akustische Premium-Privatsphäre für Großraumbüros"
French: "Quell Cabine Téléphonique – Capsule Acoustique Premium pour Bureaux Open Space"

English USP: "With an NRC of 0.95 and STC 33, this phone booth blocks 95% of office noise"
German: "Mit einem NRC von 0,95 und STC 33 blockt diese Telefonkabine 95 % des Bürolärms"
French: "Avec un NRC de 0,95 et un STC 33, cette cabine téléphonique bloque 95 % du bruit de bureau"

English meta description: "Transform your open office with the Quell Phone Booth. Superior soundproofing, built-in ventilation, LED lighting. Free delivery across Europe."
German: "Verwandeln Sie Ihr Großraumbüro mit der Quell Telefonkabine. Erstklassige Schalldämmung, integrierte Belüftung, LED-Beleuchtung. Kostenlose Lieferung europaweit."`;

// European locales that use decimal comma
const DECIMAL_COMMA_LOCALES = new Set(["de", "fr", "es", "it", "nl", "da", "sv", "no", "fi", "pl"]);

function fixDecimalSeparator(text: string, locale: string): string {
  const baseLang = locale.split("-")[0];
  if (!DECIMAL_COMMA_LOCALES.has(baseLang)) return text;
  // Replace decimal point with comma in numeric contexts (e.g. 0.95 → 0,95, 2.4 → 2,4)
  return text.replace(/(\d)\.(\d)/g, "$1,$2");
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  error?: { message: string };
}

function getApiKey(): string {
  return useTranslationStore.getState().geminiApiKey;
}

async function callGemini(prompt: string, systemInstruction: string): Promise<string> {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error("Gemini API key not configured. Go to Settings to add your key.");

  const res = await fetch("/api/gemini", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Gemini-Key": apiKey,
    },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemInstruction }] },
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 8192,
      },
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errorText}`);
  }

  const data: GeminiResponse = await res.json();
  if (data.error) throw new Error(`Gemini: ${data.error.message}`);

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Gemini returned empty response");
  return text.trim();
}

/**
 * Test the Gemini API connection with a minimal call.
 */
export async function testGeminiConnection(apiKey: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch("/api/gemini", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Gemini-Key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: "Reply with OK" }] }],
        generationConfig: { temperature: 0, maxOutputTokens: 10 },
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      if (res.status === 400 || res.status === 403) return { ok: false, error: "Invalid API key" };
      return { ok: false, error: `API error (${res.status}): ${errorText}` };
    }

    const data: GeminiResponse = await res.json();
    if (data.error) return { ok: false, error: data.error.message };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Connection failed" };
  }
}

function buildSystemPromptForLocale(targetLocale: string): string {
  const lang = getLanguageName(targetLocale);
  const baseLang = targetLocale.split("-")[0];
  const tone = LOCALE_TONE[baseLang] || "";
  return SYSTEM_PROMPT + `\n\nTARGET LANGUAGE: ${lang} (${targetLocale})` + (tone ? `\nTONE: ${tone}` : "");
}

/**
 * Translate a single field value using Gemini.
 */
export async function translateField(params: {
  sourceText: string;
  targetLocale: string;
  context?: string;
  isRichText?: boolean;
}): Promise<string> {
  const { sourceText, targetLocale, context, isRichText } = params;
  if (!sourceText.trim()) return "";

  const lang = getLanguageName(targetLocale);
  const isShopifyJson = isShopifyRichTextJson(sourceText);

  let prompt: string;
  if (isShopifyJson) {
    prompt = `Translate the following Shopify rich text JSON to ${lang}. ONLY translate the "value" fields inside text nodes. Keep ALL JSON structure, types, and formatting exactly the same. Return valid JSON only.\n\n${sourceText}`;
  } else if (isRichText) {
    prompt = `Translate the following HTML content to ${lang}. Preserve all HTML tags and attributes exactly. Only translate the visible text.\n\n${sourceText}`;
  } else {
    prompt = `Translate the following text to ${lang}${context ? ` (context: this is the "${context}" field of a product)` : ""}:\n\n${sourceText}`;
  }

  let result = await callGemini(prompt, buildSystemPromptForLocale(targetLocale));

  // Validate Shopify JSON output
  if (isShopifyJson) {
    try {
      const parsed = JSON.parse(result);
      if (parsed?.type !== "root") throw new Error("Invalid structure");
      return fixDecimalSeparator(result, targetLocale);
    } catch {
      const jsonMatch = result.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch) {
        const extracted = jsonMatch[1].trim();
        const parsed = JSON.parse(extracted);
        if (parsed?.type === "root") return fixDecimalSeparator(extracted, targetLocale);
      }
      throw new Error("Gemini returned invalid Shopify rich text JSON");
    }
  }

  return fixDecimalSeparator(result, targetLocale);
}

/**
 * Translate multiple fields in a single Gemini call (batch).
 * Returns a map of fieldKey → translated value.
 */
export async function translateBatch(params: {
  fields: Array<{ key: string; value: string; isRichText?: boolean }>;
  targetLocale: string;
  productTitle?: string;
  productType?: string;
  bodySummary?: string;
}): Promise<Record<string, string>> {
  const { fields, targetLocale, productTitle, productType, bodySummary } = params;
  const lang = getLanguageName(targetLocale);

  // Separate Shopify JSON fields (must be translated individually due to complexity)
  const jsonFields = fields.filter((f) => isShopifyRichTextJson(f.value));
  const simpleFields = fields.filter((f) => !isShopifyRichTextJson(f.value));

  const results: Record<string, string> = {};

  // Batch translate simple fields via JSON mode
  if (simpleFields.length > 0) {
    const fieldMap: Record<string, string> = {};
    for (const f of simpleFields) fieldMap[f.key] = f.value;

    // Build product context section
    let contextSection = "";
    if (productTitle || productType || bodySummary) {
      contextSection = "\nPRODUCT CONTEXT:";
      if (productTitle) contextSection += `\n- Product: ${productTitle}`;
      if (productType) contextSection += `\n- Type: ${productType}`;
      if (bodySummary) contextSection += `\n- Summary: ${bodySummary}`;
      contextSection += "\n";
    }

    const prompt = `Translate the following fields to ${lang} for an acoustic office furniture product.
${contextSection}
Return a JSON object with the same keys, where each value is the translated text. Preserve any HTML tags exactly.

INPUT:
${JSON.stringify(fieldMap, null, 2)}

Return ONLY valid JSON, no markdown or explanation.`;

    const batchResult = await callGemini(
      prompt,
      buildSystemPromptForLocale(targetLocale),
    );

    try {
      const parsed = tryParseJson(batchResult);
      if (parsed) {
        for (const [key, value] of Object.entries(parsed)) {
          if (typeof value === "string") results[key] = fixDecimalSeparator(value, targetLocale);
        }
      }
    } catch {
      // Fallback: if batch fails, translate individually
      for (const f of simpleFields) {
        results[f.key] = await translateField({
          sourceText: f.value,
          targetLocale,
          isRichText: f.isRichText,
        });
      }
    }
  }

  // Translate Shopify JSON fields individually
  for (const f of jsonFields) {
    results[f.key] = await translateField({
      sourceText: f.value,
      targetLocale,
      isRichText: true,
    });
  }

  return results;
}

function tryParseJson(text: string): Record<string, string> | null {
  try {
    return JSON.parse(text);
  } catch { /* continue */ }

  const match = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (match) {
    try {
      return JSON.parse(match[1].trim());
    } catch { /* continue */ }
  }

  return null;
}
