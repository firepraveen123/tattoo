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
