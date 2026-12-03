import { NextResponse } from "next/server";
import { getMongoDb } from "@/lib/mongo";

export async function GET() {
  try {
    const db = await getMongoDb();
    if (!db) {
      return NextResponse.json(
        { error: "MongoDB not connected — set MONGODB_URI in .env" },
        { status: 503 }
      );
    }

    const doc = await db
      .collection("settings")
      .findOne({ key: "studio_profile" });

    const envConfigured = Boolean(
      process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID
    );
    const dbConfigured = Boolean(
      doc?.whatsappAccessToken && doc?.whatsappPhoneNumberId
    );

    return NextResponse.json({
      settings: {
        shopName: String(doc?.shopName || "IMPRESSIVE TATTOO STUDIOZ"),
        address: String(doc?.address || ""),
        whatsappNumber: String(doc?.whatsappNumber || "+91 87606 61182"),
        whatsappPhoneNumberId: String(doc?.whatsappPhoneNumberId || ""),
        hasWhatsappToken: Boolean(doc?.whatsappAccessToken || process.env.WHATSAPP_ACCESS_TOKEN),
        cloudApiConfigured: envConfigured || dbConfigured,
        defaultOptOutFooter: String(doc?.defaultOptOutFooter || "Reply STOP to unsubscribe."),
        rateThrottle: Number(doc?.rateThrottle || 60),
        strictOptIn: Boolean(doc?.strictOptIn ?? true),
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to load settings",
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const db = await getMongoDb();
    if (!db) {
      return NextResponse.json(
        { error: "MongoDB not connected — set MONGODB_URI in .env" },
        { status: 503 }
      );
    }

    const body = (await request.json()) as {
      shopName?: string;
      address?: string;
      whatsappNumber?: string;
      whatsappPhoneNumberId?: string;
      whatsappAccessToken?: string;
      defaultOptOutFooter?: string;
      rateThrottle?: number;
      strictOptIn?: boolean;
    };

    const existingDoc = await db
      .collection("settings")
      .findOne({ key: "studio_profile" });

    const nextToken =
      body.whatsappAccessToken !== undefined && body.whatsappAccessToken.trim()
        ? body.whatsappAccessToken.trim()
        : String(existingDoc?.whatsappAccessToken || "");

    const update = {
      key: "studio_profile",
      shopName: (body.shopName || "").trim(),
      address: (body.address || "").trim(),
      whatsappNumber: (body.whatsappNumber || "").trim() || "+91 87606 61182",
      whatsappPhoneNumberId: (body.whatsappPhoneNumberId || "").trim(),
      whatsappAccessToken: nextToken,
      defaultOptOutFooter: (body.defaultOptOutFooter || "").trim(),
      rateThrottle: Number(body.rateThrottle || 60),
      strictOptIn: Boolean(body.strictOptIn),
      updatedAt: new Date().toISOString(),
    };

    await db
      .collection("settings")
      .updateOne(
        { key: "studio_profile" },
        { $set: update },
        { upsert: true }
      );

    return NextResponse.json({ settings: update });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to save settings",
      },
      { status: 500 }
    );
  }
}
