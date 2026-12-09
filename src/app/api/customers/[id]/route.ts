import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { getMongoDb } from "@/lib/mongo";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const db = await getMongoDb();
    if (!db) {
      return NextResponse.json(
        { error: "MongoDB not connected — set MONGODB_URI in .env" },
        { status: 503 }
      );
    }

    const { id } = await context.params;
    const col = db.collection("customers");

    const filter = ObjectId.isValid(id)
      ? { _id: new ObjectId(id) }
      : { code: id };

    const result = await col.deleteOne(filter);
    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to delete customer",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const db = await getMongoDb();
    if (!db) {
      return NextResponse.json(
        { error: "MongoDB not connected — set MONGODB_URI in .env" },
        { status: 503 }
      );
    }

    const { id } = await context.params;
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      location?: string;
      style?: string;
      snippet?: string;
      firstVisit?: string;
      amount?: number | string;
    };

    const col = db.collection("customers");
    const filter = ObjectId.isValid(id)
      ? { _id: new ObjectId(id) }
      : { code: id };

    const updateFields: Record<string, unknown> = {
      name: (body.name || "").trim(),
      email: (body.email || "").trim(),
      phone: (body.phone || "").trim(),
      location: (body.location || "").trim(),
      style: (body.style || "").trim(),
      snippet: (body.snippet || "").trim(),
      firstVisit: (body.firstVisit || "").trim(),
      amount: body.amount !== undefined ? Number(body.amount) || 0 : 0,
    };

    const result = await col.updateOne(filter, { $set: updateFields });
    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, customer: { id, ...updateFields } });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to update customer",
      },
      { status: 500 }
    );
  }
}
