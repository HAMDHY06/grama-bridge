import { NextRequest, NextResponse } from "next/server";
import { lookupSriLankanOffice } from "@/lib/officeLookup";
import { SupportedLang } from "@/lib/workflows";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      address: string;
      lang?: SupportedLang;
    };

    if (!body.address?.trim()) {
      return NextResponse.json(
        { error: "Address is required to look up the local office." },
        { status: 400 }
      );
    }

    const result = await lookupSriLankanOffice(
      body.address.trim(),
      body.lang || "en"
    );
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not look up office from address.",
      },
      { status: 500 }
    );
  }
}
