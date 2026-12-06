import { NextRequest, NextResponse } from "next/server";
import { GEMINI_MODEL, getGeminiClient } from "@/lib/gemini";
import { SupportedLang } from "@/lib/workflows";

interface CrossCheckBody {
  imageBase64: string;
  imageMimeType: string;
  fields: Record<string, string>;
  lang: SupportedLang;
  apiKeyOverride?: string;
}

const CROSS_CHECK_SCHEMA = {
  type: "object",
  properties: {
    status: {
      type: "string",
      enum: ["matched", "mismatch_flagged"],
    },
    confidence: {
      type: "integer",
    },
    extractedDocType: {
      type: "string",
    },
    extractedName: {
      type: "string",
    },
    extractedAddress: {
      type: "string",
    },
    summaryNote: {
      type: "string",
    },
    findings: {
      type: "array",
      items: { type: "string" },
    },
  },
  required: [
    "status",
    "confidence",
    "extractedDocType",
    "summaryNote",
    "findings",
  ],
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as CrossCheckBody;
    if (!body.imageBase64 || !body.imageMimeType) {
      return NextResponse.json(
        { error: "Supporting document image is required." },
        { status: 400 }
      );
    }

    const client = getGeminiClient(body.apiKeyOverride);
    const lang = body.lang || "en";

    const prompt = `You are a Sri Lankan civic document verification agent.
Compare the uploaded supporting document (e.g., NIC, CEB/Water utility bill, assessment tax receipt, or land deed) against the citizen's claimed details:
${JSON.stringify(body.fields)}

Tasks:
1. Identify the document type (extractedDocType).
2. Extract any visible name and address.
3. Check whether the name/address/ID on the document reasonably matches the claimed details (allow minor spelling variations or initials common in Sri Lanka).
4. Set status to "matched" if consistent, or "mismatch_flagged" if there is a clear discrepancy or the document is unreadable/unrelated.
5. Write summaryNote and findings in language "${lang}".`;

    const interaction = await client.interactions.create({
      model: GEMINI_MODEL,
      input: [
        { type: "text", text: prompt },
        {
          type: "image",
          data: body.imageBase64,
          mime_type: body.imageMimeType,
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ] as any,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: CROSS_CHECK_SCHEMA,
      },
      store: false,
    });

    const parsed = JSON.parse(interaction.output_text || "{}");
    return NextResponse.json(parsed);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Cross-check verification failed.",
      },
      { status: 500 }
    );
  }
}
