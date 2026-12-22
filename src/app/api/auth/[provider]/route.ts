import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

import {
  getProviderCredentials,
  isSocialProvider,
  OAUTH_STATE_COOKIE,
} from "@/lib/social-auth";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ provider: string }> },
) {
  const { provider: raw } = await context.params;
  const provider = raw.toLowerCase();

  if (!isSocialProvider(provider)) {
    return NextResponse.json(
      { error: "Unsupported provider." },
      { status: 400 },
    );
  }

  const origin = request.nextUrl.origin;
  const redirectUri = `${origin}/api/auth/callback/${provider}`;
  const { clientId, envKeys } = getProviderCredentials(provider);

  if (!clientId) {
    const label = provider.charAt(0).toUpperCase() + provider.slice(1);
    const html = `<!doctype html>
<html>
<head><meta charset="utf-8"><title>${label} Login Setup</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; padding: 32px; color: #111; background: #fff; line-height: 1.5; }
  code { background: #f4f4f5; padding: 2px 6px; border-radius: 4px; font-size: 13px; }
  .box { border: 1px solid #e4e4e7; border-radius: 12px; padding: 20px; background: #fafafa; margin-top: 16px; }
  button { margin-top: 20px; padding: 10px 20px; background: #111; color: #fff; border: 0; border-radius: 8px; cursor: pointer; font-weight: 600; }
</style>
</head>
<body>
  <h2 style="margin:0 0 8px;">${label} OAuth Not Configured Yet</h2>
  <p style="margin:0;color:#52525b;">Add your ${label} OAuth credentials to <code>.env.local</code> (and Vercel Environment Variables) to activate live ${label} sign-in:</p>
  <div class="box">
    <div><strong>Env Variables:</strong></div>
    <div style="margin-top:6px;"><code>${envKeys[0]}</code><br/><code>${envKeys[1]}</code></div>
    <div style="margin-top:14px;"><strong>Authorized Redirect URI:</strong></div>
    <div style="margin-top:6px;"><code>${redirectUri}</code></div>
  </div>
  <button onclick="window.close()">Close Window</button>
</body>
</html>`;
    return new NextResponse(html, {
      status: 200,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }

  const state = crypto.randomBytes(16).toString("hex");
  const cookieStore = await cookies();
  cookieStore.set(OAUTH_STATE_COOKIE, `${provider}:${state}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });

  let authUrl = "";

  if (provider === "google") {
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope:
        "https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile",
      state,
      prompt: "select_account",
    });
    authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  } else if (provider === "facebook") {
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "email,public_profile",
      state,
    });
    authUrl = `https://www.facebook.com/v20.0/dialog/oauth?${params.toString()}`;
  } else if (provider === "twitter") {
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "users.read tweet.read",
      state,
      code_challenge: state,
      code_challenge_method: "plain",
    });
    authUrl = `https://twitter.com/i/oauth2/authorize?${params.toString()}`;
  } else if (provider === "linkedin") {
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid profile email",
      state,
    });
    authUrl = `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
  }

  return NextResponse.redirect(authUrl);
}
