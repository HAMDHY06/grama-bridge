import { NextRequest, NextResponse } from "next/server";
import {
  CIVIC_KNOWLEDGE,
  computeReadinessScore,
} from "@/lib/civicKnowledge";
import { createInteractionWithFallback, getGeminiClient } from "@/lib/gemini";
import { decodeSriLankanNic, maskNic } from "@/lib/nic";
import { SupportedLang, WORKFLOWS, WorkflowId } from "@/lib/workflows";

interface GenerateLetterBody {
  workflowId: WorkflowId;
  lang: SupportedLang;
  fields: Record<string, string>;
  hasCrossCheckMatch?: boolean;
  apiKeyOverride?: string;
}

const LETTER_SCHEMA = {
  type: "object",
  properties: {
    letterSubject: { type: "string" },
    recipientLines: {
      type: "array",
      items: { type: "string" },
    },
    salutation: { type: "string" },
    bodyParagraphs: {
      type: "array",
      items: { type: "string" },
    },
    closing: { type: "string" },
    officerSummary: {
      type: "object",
      properties: {
        requestType: { type: "string" },
        keyDetails: {
          type: "array",
          items: { type: "string" },
        },
        readinessNote: { type: "string" },
      },
      required: ["requestType", "keyDetails", "readinessNote"],
    },
  },
  required: [
    "letterSubject",
    "recipientLines",
    "salutation",
    "bodyParagraphs",
    "closing",
    "officerSummary",
  ],
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GenerateLetterBody;
    const { workflowId, lang, fields } = body;

    const workflow = WORKFLOWS[workflowId];
    if (!workflow) {
      return NextResponse.json(
        { error: "Invalid workflow selected." },
        { status: 400 }
      );
    }

    const client = getGeminiClient(body.apiKeyOverride);

    const langName =
      lang === "si"
        ? "formal Sri Lankan administrative Sinhala (රාජ්‍ය පරිපාලන සිංහල)"
        : lang === "ta"
        ? "formal Sri Lankan administrative Tamil (உத்தியோகபூர்வ தமிழ்)"
        : "formal Sri Lankan official English";

    const today = new Date().toLocaleDateString("en-LK", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const nicInfo = decodeSriLankanNic(fields.nicNumber || "");
    const honorificHint = nicInfo.valid
      ? `NIC-derived applicant profile: birthYear=${nicInfo.birthYear}, gender=${nicInfo.gender}. Use appropriate respectful Sri Lankan honorifics.`
      : "";

    const prompt = `Generate a formal, culturally accurate Sri Lankan government request letter in ${langName}.

Workflow: ${workflow.title[lang]}
Recipient: ${workflow.recipientTitle[lang]}
Date: ${today}
Citizen Details: ${JSON.stringify(fields)}
${honorificHint}

Requirements:
1. Use authentic Sri Lankan official letter conventions, respectful honorifics, and clear concise paragraphs (2-3 paragraphs).
2. Include the citizen's exact name, NIC, address, and division/office area accurately in the body where appropriate.
3. Do NOT invent facts or document numbers that are not in Citizen Details.
4. Also generate a concise 3-4 bullet "officerSummary" (in English/bilingual-friendly clarity) so any public officer or clerk can review the request in 5 seconds.`;

    const interaction = await createInteractionWithFallback(client, {
      input: prompt,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: LETTER_SCHEMA,
      },
      store: false,
    });

    const generated = JSON.parse(interaction.output_text || "{}");
    const knowledge = CIVIC_KNOWLEDGE[workflowId];
    const readiness = computeReadinessScore(
      workflowId,
      fields,
      body.hasCrossCheckMatch
    );

    return NextResponse.json({
      date: today,
      senderName: fields.fullName || "",
      senderAddress: fields.address || "",
      senderNic: fields.nicNumber || "",
      senderNicMasked: maskNic(fields.nicNumber || ""),
      gnDivision: fields.gnDivision || "",
      checklist: workflow.checklist[lang],
      readiness,
      civicGuidance: {
        officeToVisit: knowledge.officeToVisit[lang],
        publicDaysTip: knowledge.publicDaysTip[lang],
        estimatedTurnaround: knowledge.estimatedTurnaround[lang],
        officialFee: knowledge.officialFee[lang],
        helpline: knowledge.helpline,
      },
      ...generated,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to generate letter.";
    console.error("[Grama-Bridge Letter Error]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
