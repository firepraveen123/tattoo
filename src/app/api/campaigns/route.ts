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

    const docs = await db
      .collection("campaigns")
      .find({})
      .sort({ createdAt: -1, _id: -1 })
      .toArray();

    const campaigns = docs.map((d) => ({
      id: String(d._id),
      title: String(d.title || ""),
      message: String(d.message || ""),
      offerTitle: String(d.offerTitle || ""),
      sent: Number(d.sent || 0),
      delivered: Number(d.delivered || 0),
      read: Number(d.read || 0),
      failed: Number(d.failed || 0),
      createdAt: String(d.createdAt || ""),
    }));

    return NextResponse.json({ campaigns });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to fetch campaigns",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const db = await getMongoDb();
    if (!db) {
      return NextResponse.json(
        { error: "MongoDB not connected — set MONGODB_URI in .env" },
        { status: 503 }
      );
    }

    const body = (await request.json()) as {
      title?: string;
      message?: string;
      offerTitle?: string;
      recipientCount?: number;
      recipients?: Array<{ id?: string; name?: string; phone?: string }>;
    };

    const recipientList = Array.isArray(body.recipients)
      ? body.recipients.filter((r) => r.phone && r.phone.trim())
      : [];
    const recipientCount = recipientList.length || Number(body.recipientCount || 0);
    if (recipientCount <= 0) {
      return NextResponse.json(
        { error: "Select at least one opted-in recipient." },
        { status: 400 }
      );
    }

    const rawMessage = (body.message || "").trim();
    const offerTitle = (body.offerTitle || "").trim();
    const fullMessageBase = offerTitle
      ? `${rawMessage}\n\nFeatured Offer: ${offerTitle}\n\nReply STOP to unsubscribe.`
      : `${rawMessage}\n\nReply STOP to unsubscribe.`;

    const settingsDoc = await db
      .collection("settings")
      .findOne({ key: "studio_profile" });

    const accessToken =
      process.env.WHATSAPP_ACCESS_TOKEN ||
      String(settingsDoc?.whatsappAccessToken || "").trim();
    const phoneNumberId =
      process.env.WHATSAPP_PHONE_NUMBER_ID ||
      String(settingsDoc?.whatsappPhoneNumberId || "").trim();

    const normalizePhone = (phone: string) => {
      const digits = phone.replace(/\D/g, "");
      return digits.length === 10 ? `91${digits}` : digits;
    };

    const personalize = (name?: string) => {
      const firstName = (name || "Friend").trim().split(/\s+/)[0] || "Friend";
      return fullMessageBase.replace(/\{\{customer_name\}\}/g, firstName);
    };

    // If Meta WhatsApp Business Cloud API credentials are configured, send bulk messages in parallel batches
    if (accessToken && phoneNumberId && recipientList.length > 0) {
      let sentCount = 0;
      let failedCount = 0;
      let lastError = "";
      const BATCH_SIZE = 10;

      for (let i = 0; i < recipientList.length; i += BATCH_SIZE) {
        const batch = recipientList.slice(i, i + BATCH_SIZE);
        const results = await Promise.all(
          batch.map(async (r) => {
            const to = normalizePhone(r.phone || "");
            const textBody = personalize(r.name);
            try {
              const waRes = await fetch(
                `https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`,
                {
                  method: "POST",
                  headers: {
                    Authorization: `Bearer ${accessToken}`,
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    messaging_product: "whatsapp",
                    to,
                    type: "text",
                    text: { body: textBody },
                  }),
                }
              );

              if (waRes.ok) {
                return { ok: true, error: "" };
              }
              const errJson = (await waRes.json().catch(() => ({}))) as {
                error?: { message?: string };
              };
              return {
                ok: false,
                error:
                  errJson?.error?.message || `Meta API HTTP ${waRes.status}`,
              };
            } catch (err) {
              return {
                ok: false,
                error:
                  err instanceof Error
                    ? err.message
                    : "Network error calling Meta API",
              };
            }
          })
        );

        for (const resItem of results) {
          if (resItem.ok) {
            sentCount += 1;
          } else {
            failedCount += 1;
            if (resItem.error) lastError = resItem.error;
          }
        }
      }

      const doc = {
        title:
          (body.title || "").trim() ||
          (offerTitle ? `${offerTitle} Broadcast` : "Studio WhatsApp Campaign"),
        message: rawMessage,
        offerTitle,
        sent: sentCount,
        delivered: sentCount,
        read: 0,
        failed: failedCount,
        createdAt: new Date().toISOString(),
      };

      const result = await db.collection("campaigns").insertOne(doc);
      return NextResponse.json(
        {
          mode: "cloud_api",
          error: failedCount > 0 ? lastError : undefined,
          campaign: { id: String(result.insertedId), ...doc },
        },
        { status: sentCount > 0 ? 201 : 502 }
      );
    }

    // Fallback: Meta Cloud API not configured — do not fake delivery; return wa.me links
    const waLinks = recipientList.map((r) => {
      const to = normalizePhone(r.phone || "");
      const textBody = personalize(r.name);
      return {
        name: r.name || r.phone || "Customer",
        phone: r.phone || "",
        url: `https://wa.me/${to}?text=${encodeURIComponent(textBody)}`,
      };
    });

    const doc = {
      title:
        (body.title || "").trim() ||
        (offerTitle ? `${offerTitle} Broadcast` : "Studio WhatsApp Campaign"),
      message: rawMessage,
      offerTitle,
      sent: 0,
      delivered: 0,
      read: 0,
      failed: 0,
      createdAt: new Date().toISOString(),
    };

    const result = await db.collection("campaigns").insertOne(doc);
    return NextResponse.json(
      {
        mode: "wa_link",
        waLinks,
        warning:
          "Meta WhatsApp Cloud API credentials (WHATSAPP_ACCESS_TOKEN & WHATSAPP_PHONE_NUMBER_ID) are not configured in .env. Use the WhatsApp link to send directly.",
        campaign: { id: String(result.insertedId), ...doc },
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to create campaign",
      },
      { status: 500 }
    );
  }
}
