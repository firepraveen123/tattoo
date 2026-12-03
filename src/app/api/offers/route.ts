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
      .collection("offers")
      .find({})
      .sort({ _id: -1 })
      .toArray();

    const offers = docs.map((d) => ({
      id: String(d._id),
      title: String(d.title || ""),
      category: String(d.category || "Studio Offer"),
      discount: String(d.discount || ""),
      status: String(d.status || "Active"),
      dateRange: String(d.dateRange || ""),
      description: String(d.description || ""),
    }));

    return NextResponse.json({ offers });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to fetch offers",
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
      category?: string;
      discount?: string;
      status?: string;
      dateRange?: string;
      description?: string;
    };

    const title = (body.title || "").trim();
    const discount = (body.discount || "").trim();
    const description = (body.description || "").trim();

    if (!title || !discount || !description) {
      return NextResponse.json(
        { error: "Title, discount, and description are required." },
        { status: 400 }
      );
    }

    const doc = {
      title,
      category: (body.category || "").trim() || "Flash Drop",
      discount,
      status: (body.status || "").trim() || "Active",
      dateRange: (body.dateRange || "").trim() || "Dec 2026",
      description,
      createdAt: new Date().toISOString(),
    };

    const result = await db.collection("offers").insertOne(doc);
    return NextResponse.json(
      { offer: { id: String(result.insertedId), ...doc } },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to create offer",
      },
      { status: 500 }
    );
  }
}
