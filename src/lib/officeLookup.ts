import { createInteractionWithFallback, getGeminiClient } from "@/lib/gemini";
import { SupportedLang } from "@/lib/workflows";

export async function lookupSriLankanOffice(
  address: string,
  lang: SupportedLang
): Promise<{
  divisionalSecretariat: string;
  district: string;
  localAuthority: string;
  summary: string;
}> {
  const client = getGeminiClient();

  const prompt = `Using Google Search, find the Sri Lankan Divisional Secretariat, District, and Municipal/Urban Council or Pradeshiya Sabha for this address:
"${address}"

Reply ONLY with valid JSON (no markdown fences) in this exact format:
{
  "divisionalSecretariat": "Name of Divisional Secretariat (e.g., Maharagama Divisional Secretariat)",
  "district": "District name (e.g., Colombo)",
  "localAuthority": "Municipal Council / Urban Council / Pradeshiya Sabha name",
  "summary": "1 short helpful sentence in language '${lang}' explaining which office serves this address"
}`;

  const interaction = await createInteractionWithFallback(client, {
    input: prompt,
    tools: [{ type: "google_search" }],
    store: false,
  });

  const raw = (interaction.output_text || "{}")
    .replace(/```json\s*|```/g, "")
    .trim();
  const parsed = JSON.parse(raw);
  return {
    divisionalSecretariat: parsed.divisionalSecretariat || "",
    district: parsed.district || "",
    localAuthority: parsed.localAuthority || "",
    summary: parsed.summary || "",
  };
}
