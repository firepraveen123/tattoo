import { NextResponse } from "next/server";
import { getMongoDb } from "@/lib/mongo";

function capitalizeWords(value: string): string {
  return value.trim().replace(/\b([a-z])/g, (char) => char.toUpperCase());
}

function capitalizeSentence(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export async function GET(request: Request) {
  try {
    const db = await getMongoDb();
    if (!db) {
      return NextResponse.json(
        { error: "MongoDB not connected — set MONGODB_URI in .env" },
        { status: 503 }
      );
    }

    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") || "").trim();
    const style = (searchParams.get("style") || "").trim();
    const consent = (searchParams.get("consent") || "").trim();
    const fromDate = (searchParams.get("fromDate") || "").trim();

    const filter: Record<string, unknown> = {};
    if (q) {
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: { $regex: escaped, $options: "i" } },
        { code: { $regex: escaped, $options: "i" } },
        { phone: { $regex: escaped, $options: "i" } },
      ];
    }
    if (style) filter.style = style;
    if (consent) filter.consent = consent;
    if (fromDate) filter.firstVisit = { $gte: fromDate };

    const docs = await db
      .collection("customers")
      .find(filter)
      .sort({ firstVisit: -1, _id: -1 })
      .toArray();

    const customers = docs.map((d) => ({
      id: String(d._id),
      code: String(d.code || ""),
      name: capitalizeWords(String(d.name || "")),
      email: String(d.email || ""),
      phone: String(d.phone || ""),
      location: capitalizeWords(String(d.location || "")),
      style: capitalizeWords(String(d.style || "")),
      snippet: capitalizeWords(String(d.snippet || "")),
      firstVisit: String(d.firstVisit || ""),
      amount: Number(d.amount || 0),
      consent: String(d.consent || "Opted-In"),
    }));

    return NextResponse.json({ customers, total: customers.length });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to fetch customers",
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
      name?: string;
      phone?: string;
      email?: string;
      dob?: string;
      gender?: string;
      location?: string;
      style?: string;
      firstVisit?: string;
      snippet?: string;
      notes?: string;
      amount?: number | string;
      consent?: boolean;
    };

    const name = capitalizeWords(body.name || "");
    const phone = (body.phone || "").trim();
    const location = capitalizeWords(body.location || "");
    const style = capitalizeWords(body.style || "");
    const firstVisit = (body.firstVisit || "").trim();

    if (!name || !phone || !location || !style || !firstVisit) {
      return NextResponse.json(
        { error: "Please fill all required customer fields." },
        { status: 400 }
      );
    }

    const col = db.collection("customers");
    const existing = await col.findOne({ phone });
    if (existing) {
      return NextResponse.json(
        { error: `A customer with WhatsApp number ${phone} already exists.` },
        { status: 409 }
      );
    }

    const now = new Date();
    const month = now.toLocaleString("en-US", { month: "short" });
    const code = `ITS - ${month}-${now.getDate()}-${now.getFullYear()}`;

    const doc = {
      code,
      name,
      email: (body.email || "").trim(),
      phone,
      dob: (body.dob || "").trim(),
      gender: (body.gender || "").trim(),
      location,
      style,
      firstVisit,
      snippet: capitalizeWords(
        (body.snippet || "").trim() || `${style} consultation`
      ),
      notes: capitalizeSentence(body.notes || ""),
      amount: body.amount ? Number(body.amount) || 0 : 0,
      consent: body.consent === false ? "Unsubscribed" : "Opted-In",
      createdAt: new Date().toISOString(),
    };

    const result = await col.insertOne(doc);
    return NextResponse.json(
      { customer: { id: String(result.insertedId), ...doc } },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to register customer",
      },
      { status: 500 }
    );
  }
}
