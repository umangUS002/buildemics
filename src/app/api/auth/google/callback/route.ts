import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getRequestOrigin, setSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed-data";

const GOOGLE_OAUTH_STATE_COOKIE = "buildemics_google_state";

export async function GET(req: Request) {
  const origin = getRequestOrigin(req);
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const oauthError = searchParams.get("error");

  if (oauthError || !code || !state) {
    return NextResponse.redirect(
      new URL("/login?error=google_cancelled", origin)
    );
  }

  const cookieStore = await cookies();
  const expectedState = cookieStore.get(GOOGLE_OAUTH_STATE_COOKIE)?.value;
  cookieStore.delete(GOOGLE_OAUTH_STATE_COOKIE);

  if (!expectedState || expectedState !== state) {
    return NextResponse.redirect(
      new URL("/login?error=google_state_mismatch", origin)
    );
  }

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      new URL("/login?error=google_not_configured", origin)
    );
  }

  try {
    const redirectUri = `${origin}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(
        new URL("/login?error=google_token_failed", origin)
      );
    }

    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) {
      return NextResponse.redirect(
        new URL("/login?error=google_token_failed", origin)
      );
    }

    const profileRes = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      }
    );

    if (!profileRes.ok) {
      return NextResponse.redirect(
        new URL("/login?error=google_userinfo_failed", origin)
      );
    }

    const googleUser = (await profileRes.json()) as {
      sub?: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
    };

    if (!googleUser.sub || !googleUser.email || !googleUser.email_verified) {
      return NextResponse.redirect(
        new URL("/login?error=google_unverified_email", origin)
      );
    }

    await ensureSeeded();

    const normalizedEmail = googleUser.email.trim().toLowerCase();
    const displayName =
      googleUser.name?.trim() || normalizedEmail.split("@")[0];

    let user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: normalizedEmail,
          name: displayName,
          googleId: googleUser.sub,
          authProvider: "google",
          role: "STUDENT",
        },
      });
    } else if (!user.googleId) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          googleId: googleUser.sub,
          authProvider: user.passwordHash ? "both" : "google",
        },
      });
    }

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const destination = user.role === "ADMIN" ? "/admin" : "/profile";
    return NextResponse.redirect(new URL(destination, origin));
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    return NextResponse.redirect(
      new URL("/login?error=google_auth_failed", origin)
    );
  }
}
