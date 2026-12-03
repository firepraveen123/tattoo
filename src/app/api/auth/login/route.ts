import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { createSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";
import { ensureMongoAdminUser, getMongoDb } from "@/lib/mongo";

const FALLBACK_ADMIN_EMAIL = "admin@tattoo.com";
const FALLBACK_ADMIN_PASS = "Admin@123";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };
    const email = (body.email || "").trim();
    const password = body.password || "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    let authenticated = false;
    let role = "ADMIN";
    let canonicalEmail = email;
    let authSource: "mongodb" | "local-fallback" = "local-fallback";

    // 1. Authenticate against MongoDB Atlas
    try {
      const mongoDb = await getMongoDb();
      if (mongoDb) {
        await ensureMongoAdminUser();
        const user = await mongoDb.collection("admin_users").findOne<{
          email: string;
          passwordHash: string;
          role?: string;
        }>({
          email: {
            $regex: `^${email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
            $options: "i",
          },
        });

        if (user && (await bcrypt.compare(password, user.passwordHash))) {
          authenticated = true;
          role = user.role || "ADMIN";
          canonicalEmail = user.email;
          authSource = "mongodb";
        }
      }
    } catch {
      // MongoDB unreachable or credentials not configured yet
    }

    // 2. Fallback to local admin credentials
    if (
      !authenticated &&
      authSource === "local-fallback" &&
      email.toLowerCase() === FALLBACK_ADMIN_EMAIL.toLowerCase() &&
      password === FALLBACK_ADMIN_PASS
    ) {
      authenticated = true;
      canonicalEmail = FALLBACK_ADMIN_EMAIL;
      role = "ADMIN";
    }

    if (!authenticated) {
      return NextResponse.json(
        { error: "Invalid studio username or password." },
        { status: 401 }
      );
    }

    const token = await createSessionToken(canonicalEmail, role);
    const response = NextResponse.json({
      ok: true,
      user: { email: canonicalEmail, role },
      authSource,
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to process login request." },
      { status: 500 }
    );
  }
}
