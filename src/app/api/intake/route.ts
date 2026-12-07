import { NextRequest, NextResponse } from "next/server";
import { GEMINI_MODEL, getGeminiClient } from "@/lib/gemini";
import { isValidSriLankanNic, maskPiiText, normalizeNic } from "@/lib/nic";
import { SupportedLang, WORKFLOWS, WorkflowId } from "@/lib/workflows";

interface IntakeRequestBody {
  text?: string;
  audioBase64?: string;
  audioMimeType?: string;
  imageBase64?: string;
  imageMimeType?: string;
  lang?: SupportedLang;
  selectedWorkflow?: WorkflowId | "auto";
  currentFields?: Record<string, string>;
  apiKeyOverride?: string;
}

const INTAKE_SCHEMA = {
  type: "object",
  properties: {
    detectedWorkflow: {
      type: "string",
      enum: [
        "residence_character",
        "samurdhi_welfare",
        "ds_land_permit",
        "custom_public_office",
        "notice_explainer",
      ],
    },
    detectedLang: {
      type: "string",
      enum: ["en", "si", "ta"],
    },
    transcriptionOrSummary: {
      type: "string",
      description:
        "Brief transcription of voice/text or summary of the uploaded notice in the user's language.",
    },
    extractedFields: {
      type: "object",
      properties: {
        fullName: { type: "string" },
        nicNumber: { type: "string" },
        address: { type: "string" },
        gnDivision: { type: "string" },
        yearsAtAddress: { type: "string" },
        purpose: { type: "string" },
        householdSize: { type: "string" },
        monthlyIncomeOrSituation: { type: "string" },
        appealReason: { type: "string" },
        requestCategory: { type: "string" },
        landLocationOrDeedNo: { type: "string" },
        reason: { type: "string" },
        targetOffice: { type: "string" },
      },
    },
    noticeExplanation: {
      type: "object",
      properties: {
        plainSummary: { type: "string" },
        actionRequired: { type: "string" },
        deadline: { type: "string" },
        officeToVisit: { type: "string" },
        documentsNeeded: {
          type: "array",
          items: { type: "string" },
        },
      },
    },
    nextQuestion: {
      type: "string",
      description:
        "One polite, simple question in detectedLang asking for the next missing required field, or empty string if complete.",
    },
  },
  required: [
    "detectedWorkflow",
    "detectedLang",
    "transcriptionOrSummary",
    "extractedFields",
    "nextQuestion",
  ],
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as IntakeRequestBody;
    const lang: SupportedLang = body.lang || "en";
    const currentFields = body.currentFields || {};

    if (!body.text && !body.audioBase64 && !body.imageBase64) {
      return NextResponse.json(
        { error: "Please provide text, voice audio, or a photo." },
        { status: 400 }
      );
    }

    const client = getGeminiClient(body.apiKeyOverride);

    const workflowHint =
      body.selectedWorkflow && body.selectedWorkflow !== "auto"
        ? `User selected workflow: ${body.selectedWorkflow}.`
        : "Auto-detect the best matching workflow from the input.";

    const systemInstruction = `You are a respectful, accessible Sri Lankan civic assistant helping citizens prepare requests for Divisional Secretariats, Municipal/Urban Councils, Ministries, and any Sri Lankan public office.
Supported languages: Sinhala (si), Tamil (ta), English (en), plus Singlish and Tanglish (Latin-script Sinhala/Tamil).
${workflowHint}
Current already-collected fields: ${JSON.stringify(currentFields)}

Workflows & their required fields:
1. residence_character: fullName, nicNumber, address, gnDivision, yearsAtAddress, purpose
2. samurdhi_welfare: fullName, nicNumber, address, gnDivision, householdSize, monthlyIncomeOrSituation, appealReason
3. ds_land_permit: fullName, nicNumber, address, gnDivision, requestCategory, landLocationOrDeedNo, reason
4. custom_public_office: fullName, nicNumber, address, targetOffice, purpose (Use for Motor Traffic, Passport Office, Municipal/Urban Council, Ministries, or any other Sri Lankan public office)
5. notice_explainer: (Use when user uploads a photo of a government notice/form or asks what a letter means). Populate noticeExplanation in simple ${lang} language.

Rules:
- Extract any new field values from the user's text, voice audio, or uploaded image and merge mentally with currentFields (return only non-empty strings for known fields).
- Respond STRICTLY in the selected UI language "${lang}" ("si" = Sinhala script, "ta" = Tamil script, "en" = English) for "transcriptionOrSummary" and "nextQuestion", even if the user typed in Singlish/Tanglish/English.
- If any required fields for the detectedWorkflow are still missing, ask for ONLY ONE or TWO closely related missing items in a warm, simple, respectful question in "nextQuestion".
- If all required fields are present (or it is notice_explainer), set "nextQuestion" to "".`;

    type IntakeContentPart =
      | { type: "text"; text: string }
      | { type: "audio"; data: string; mime_type: string }
      | { type: "image"; data: string; mime_type: string };

    const inputParts: IntakeContentPart[] = [
      {
        type: "text",
        text: body.text
          ? `${systemInstruction}\n\nCitizen input: ${body.text}`
          : `${systemInstruction}\n\nPlease analyze the attached audio and/or image.`,
      },
    ];

    if (body.audioBase64 && body.audioMimeType) {
      inputParts.push({
        type: "audio",
        data: body.audioBase64,
        mime_type: body.audioMimeType,
      });
    }

    if (body.imageBase64 && body.imageMimeType) {
      inputParts.push({
        type: "image",
        data: body.imageBase64,
        mime_type: body.imageMimeType,
      });
    }

    const interaction = await client.interactions.create({
      model: GEMINI_MODEL,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      input: inputParts as any,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: INTAKE_SCHEMA,
      },
      store: false,
    });

    const rawText = interaction.output_text || "{}";
    const parsed = JSON.parse(rawText);

    const workflowId: WorkflowId =
      body.selectedWorkflow && body.selectedWorkflow !== "auto"
        ? body.selectedWorkflow
        : parsed.detectedWorkflow || "residence_character";

    const mergedFields: Record<string, string> = { ...currentFields };
    if (parsed.extractedFields && typeof parsed.extractedFields === "object") {
      for (const [k, v] of Object.entries(parsed.extractedFields)) {
        if (typeof v === "string" && v.trim()) {
          mergedFields[k] = k === "nicNumber" ? normalizeNic(v) : v.trim();
        }
      }
    }

    const workflowDef = WORKFLOWS[workflowId];
    const missingFields = workflowDef.fields
      .filter((f) => f.required && !mergedFields[f.key]?.trim())
      .map((f) => f.key);

    const nicValue = mergedFields.nicNumber || "";
    const nicInvalid =
      workflowId !== "notice_explainer" &&
      Boolean(nicValue) &&
      !isValidSriLankanNic(nicValue);

    let nextQuestion: string = parsed.nextQuestion || "";
    if (nicInvalid) {
      const nicMessages: Record<SupportedLang, string> = {
        en: `The NIC number "${nicValue}" doesn't match Sri Lankan format (9 digits + V/X, or 12 digits). Could you please double-check it?`,
        si: `"${nicValue}" ජාතික හැඳුනුම්පත් අංකය නිවැරදි ආකෘතියේ නොවේ (ඉලක්කම් 9 + V/X හෝ ඉලක්කම් 12). කරුණාකර නැවත පරීක්ෂා කරන්න.`,
        ta: `"${nicValue}" என்ற NIC எண் சரியான வடிவத்தில் இல்லை (9 இலக்கங்கள் + V/X அல்லது 12 இலக்கங்கள்). தயவுசெய்து மீண்டும் சரிபார்க்கவும்.`,
      };
      nextQuestion = nicMessages[lang];
    }

    const isComplete =
      workflowId === "notice_explainer" ||
      (missingFields.length === 0 && !nicInvalid);

    // Responsible AI: log only masked PII
    console.info(
      `[Grama-Bridge Intake] workflow=${workflowId} lang=${lang} complete=${isComplete} summary="${maskPiiText(
        parsed.transcriptionOrSummary || ""
      )}"`
    );

    return NextResponse.json({
      workflowId,
      detectedLang: parsed.detectedLang || lang,
      transcriptionOrSummary: parsed.transcriptionOrSummary || "",
      fields: mergedFields,
      missingFields,
      nicInvalid,
      nextQuestion: isComplete ? "" : nextQuestion,
      isComplete,
      noticeExplanation: parsed.noticeExplanation || null,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to process intake.";
    console.error("[Grama-Bridge Intake Error]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
