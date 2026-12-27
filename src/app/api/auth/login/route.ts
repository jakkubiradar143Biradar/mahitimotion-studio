import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const expectedUser = process.env.AUTH_USER;
    const salt = process.env.AUTH_SALT;
    const expectedHash = process.env.AUTH_HASH;
    const secret = process.env.AUTH_SECRET;

    if (!expectedUser || !salt || !expectedHash || !secret) {
      return NextResponse.json(
        { error: "Server auth is not configured yet." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const user = String(body?.user || "").trim();
    const password = String(body?.password || "");

    const userBuf = Buffer.from(user, "utf8");
    const expectedUserBuf = Buffer.from(expectedUser, "utf8");
    const userOk =
      userBuf.length === expectedUserBuf.length &&
      crypto.timingSafeEqual(userBuf, expectedUserBuf);

    const derived = crypto.scryptSync(password, salt, 32);
    const expectedBuf = Buffer.from(expectedHash, "hex");
    const passOk =
      derived.length === expectedBuf.length &&
      crypto.timingSafeEqual(derived, expectedBuf);

    if (!userOk || !passOk) {
      // Brute-force slow-down delay
      await new Promise((r) => setTimeout(r, 650));
      return NextResponse.json(
        { error: "Invalid Login ID or Password." },
        { status: 401 }
      );
    }

    const token = await createSessionToken(expectedUser, secret);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 400 });
  }
}
