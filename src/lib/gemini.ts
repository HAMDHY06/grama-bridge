import { GoogleGenAI } from "@google/genai";

export const GEMINI_MODEL = "gemini-3.5-flash-lite";
export const FALLBACK_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-3.8-flash",
];

export function getGeminiClient(apiKeyOverride?: string): GoogleGenAI {
  const apiKey = (apiKeyOverride || process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new Error(
      "GEMINI_API_KEY is missing. Add it to .env.local or paste it in the Settings key field."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { apiVersion: "v1beta", timeout: 12000 },
  });
}

/**
 * Calls client.interactions.create with automatic fast fallback across
 * Gemini Flash models so temporary 503/429 spikes never stall the UI.
 */
export async function createInteractionWithFallback(
  client: GoogleGenAI,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  params: Record<string, any>
) {
  let lastError: unknown;
  for (const model of FALLBACK_MODELS) {
    try {
      return await client.interactions.create({
        ...params,
        model,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any);
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[Grama-Bridge] Model ${model} failed (${msg}), trying next fallback...`);
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error("All Gemini models are currently busy. Please try again.");
}
