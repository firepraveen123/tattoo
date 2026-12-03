import { NextResponse } from "next/server";
import { getMongoStatus } from "@/lib/mongo";

export async function GET() {
  const mongodb = await getMongoStatus();
  return NextResponse.json({ mongodb });
}
