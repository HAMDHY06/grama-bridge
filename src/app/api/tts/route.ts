import { NextRequest, NextResponse } from "next/server";
import { getGeminiClient } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      text: string;
      apiKeyOverride?: string;
    };

    if (!body.text?.trim()) {
      return NextResponse.json({ error: "Text is required for TTS." }, { status: 400 });
    }

    const client = getGeminiClient(body.apiKeyOverride);
    const interaction = await client.interactions.create({
      model: "gemini-3.8-flash-tts",
      input: `Read the following civic message clearly, warmly, and at a natural pace:\n\n${body.text}`,
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      return NextResponse.json(
        { error: "No audio returned by TTS model." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      audioBase64: audio.data,
      mimeType: audio.mime_type || "audio/wav",
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "TTS generation failed." },
      { status: 500 }
    );
  }
}
