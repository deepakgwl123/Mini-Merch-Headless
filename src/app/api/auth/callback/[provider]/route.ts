import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

import {
  getProviderCredentials,
  isSocialProvider,
  OAUTH_STATE_COOKIE,
  signSocialSession,
  SOCIAL_COOKIE,
  type SocialUserSession,
} from "@/lib/social-auth";

function popupResultHtml(ok: boolean, message?: string) {
  const safeMsg = (message ?? "").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return new NextResponse(
    `<!doctype html>
<html>
<head><meta charset="utf-8"><title>${ok ? "Signed In" : "Sign In Error"}</title></head>
<body style="font-family:sans-serif;padding:32px;text-align:center;">
  <p>${ok ? "Signed in! Closing window..." : safeMsg || "Authentication failed."}</p>
  <script>
    if (window.opener) {
      window.opener.postMessage({ type: "${ok ? "mm_social_auth_success" : "mm_social_auth_error"}", message: ${JSON.stringify(message ?? "")} }, window.location.origin);
      window.close();
    } else {
      window.location.href = "/account";
    }
  </script>
</body>
</html>`,
    { headers: { "content-type": "text/html; charset=utf-8" } },
  );
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ provider: string }> },
) {
  const { provider: raw } = await context.params;
  const provider = raw.toLowerCase();

  if (!isSocialProvider(provider)) {
    return popupResultHtml(false, "Unsupported provider.");
  }

  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const errorParam = request.nextUrl.searchParams.get("error");

  if (errorParam || !code) {
    return popupResultHtml(false, errorParam || "Authorization cancelled.");
  }

  const cookieStore = await cookies();
  const savedState = cookieStore.get(OAUTH_STATE_COOKIE)?.value;
  cookieStore.delete(OAUTH_STATE_COOKIE);

  if (!savedState || savedState !== `${provider}:${state}`) {
    return popupResultHtml(false, "Invalid OAuth state. Please try again.");
  }

  const { clientId, clientSecret } = getProviderCredentials(provider);
  const redirectUri = `${request.nextUrl.origin}/api/auth/callback/${provider}`;

  try {
    let user: SocialUserSession | null = null;

    if (provider === "google") {
      const tokRes = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
        }),
      });
      const tok = (await tokRes.json()) as { access_token?: string };
      if (!tok.access_token) throw new Error("Google token exchange failed.");

      const infoRes = await fetch(
        "https://www.googleapis.com/oauth2/v2/userinfo",
        { headers: { Authorization: `Bearer ${tok.access_token}` } },
      );
      const info = (await infoRes.json()) as {
        email?: string;
        given_name?: string;
        family_name?: string;
        picture?: string;
      };
      user = {
        provider: "google",
        email: info.email || "",
        firstName: info.given_name || "Google",
        lastName: info.family_name || "User",
        avatar: info.picture,
      };
    } else if (provider === "facebook") {
      const tokUrl = new URL(
        "https://graph.facebook.com/v20.0/oauth/access_token",
      );
      tokUrl.searchParams.set("client_id", clientId);
      tokUrl.searchParams.set("client_secret", clientSecret);
      tokUrl.searchParams.set("redirect_uri", redirectUri);
      tokUrl.searchParams.set("code", code);
      const tok = (await (await fetch(tokUrl)).json()) as {
        access_token?: string;
      };
      if (!tok.access_token) throw new Error("Facebook token exchange failed.");

      const infoRes = await fetch(
        `https://graph.facebook.com/me?fields=id,first_name,last_name,email&access_token=${encodeURIComponent(tok.access_token)}`,
      );
      const info = (await infoRes.json()) as {
        email?: string;
        first_name?: string;
        last_name?: string;
      };
      user = {
        provider: "facebook",
        email: info.email || "",
        firstName: info.first_name || "Facebook",
        lastName: info.last_name || "User",
      };
    } else if (provider === "linkedin") {
      const tokRes = await fetch(
        "https://www.linkedin.com/oauth/v2/accessToken",
        {
          method: "POST",
          headers: { "content-type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            grant_type: "authorization_code",
            code,
            redirect_uri: redirectUri,
            client_id: clientId,
            client_secret: clientSecret,
          }),
        },
      );
      const tok = (await tokRes.json()) as { access_token?: string };
      if (!tok.access_token) throw new Error("LinkedIn token exchange failed.");

      const infoRes = await fetch("https://api.linkedin.com/v2/userinfo", {
        headers: { Authorization: `Bearer ${tok.access_token}` },
      });
      const info = (await infoRes.json()) as {
        email?: string;
        given_name?: string;
        family_name?: string;
        picture?: string;
      };
      user = {
        provider: "linkedin",
        email: info.email || "",
        firstName: info.given_name || "LinkedIn",
        lastName: info.family_name || "User",
        avatar: info.picture,
      };
    } else if (provider === "twitter") {
      const basic = Buffer.from(`${clientId}:${clientSecret}`).toString(
        "base64",
      );
      const tokRes = await fetch("https://api.twitter.com/2/oauth2/token", {
        method: "POST",
        headers: {
          "content-type": "application/x-www-form-urlencoded",
          Authorization: `Basic ${basic}`,
        },
        body: new URLSearchParams({
          code,
          grant_type: "authorization_code",
          redirect_uri: redirectUri,
          code_verifier: state || "",
        }),
      });
      const tok = (await tokRes.json()) as { access_token?: string };
      if (!tok.access_token) throw new Error("Twitter token exchange failed.");

      const infoRes = await fetch("https://api.twitter.com/2/users/me", {
        headers: { Authorization: `Bearer ${tok.access_token}` },
      });
      const info = (await infoRes.json()) as {
        data?: { name?: string; username?: string };
      };
      const parts = (info.data?.name || info.data?.username || "Twitter User")
        .trim()
        .split(/\s+/);
      user = {
        provider: "twitter",
        email: info.data?.username ? `${info.data.username}@x.com` : "",
        firstName: parts[0] || "Twitter",
        lastName: parts.slice(1).join(" ") || "",
      };
    }

    if (!user) throw new Error("Could not load user profile.");

    cookieStore.set(SOCIAL_COOKIE, signSocialSession(user), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 14, // 14 days
    });

    return popupResultHtml(true);
  } catch (err) {
    console.error(`Social auth (${provider}) failed:`, err);
    return popupResultHtml(
      false,
      err instanceof Error ? err.message : "Social login failed.",
    );
  }
}
