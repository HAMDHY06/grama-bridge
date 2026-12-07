import { GoogleGenAI } from "@google/genai";

export const GEMINI_MODEL = "gemini-3.5-flash-lite";

export function getGeminiClient(apiKeyOverride?: string): GoogleGenAI {
  const apiKey = (apiKeyOverride || process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new Error(
      "GEMINI_API_KEY is missing. Add it to .env.local or paste it in the Settings key field."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { apiVersion: "v1beta", timeout: 25000 },
  });
}
