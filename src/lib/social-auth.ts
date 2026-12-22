import crypto from "node:crypto";

export type SocialProvider = "google" | "facebook" | "twitter" | "linkedin";

export const SOCIAL_COOKIE = "mm_social_user";
export const OAUTH_STATE_COOKIE = "mm_oauth_state";

export interface SocialUserSession {
  provider: SocialProvider;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string;
}

function getSigningSecret(): string {
  return (
    process.env.SOCIAL_AUTH_SECRET ||
    process.env.SHOPIFY_CLIENT_SECRET ||
    "mini-merch-dev-social-secret"
  );
}

export function signSocialSession(user: SocialUserSession): string {
  const payload = Buffer.from(JSON.stringify(user), "utf8").toString(
    "base64url",
  );
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySocialSession(
  token: string | undefined,
): SocialUserSession | null {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");
  if (sig !== expected) return null;
  try {
    return JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as SocialUserSession;
  } catch {
    return null;
  }
}

export function getProviderCredentials(provider: SocialProvider): {
  clientId: string;
  clientSecret: string;
  envKeys: [string, string];
} {
  switch (provider) {
    case "google":
      return {
        clientId: process.env.GOOGLE_CLIENT_ID || "",
        clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
        envKeys: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
      };
    case "facebook":
      return {
        clientId: process.env.FACEBOOK_CLIENT_ID || "",
        clientSecret: process.env.FACEBOOK_CLIENT_SECRET || "",
        envKeys: ["FACEBOOK_CLIENT_ID", "FACEBOOK_CLIENT_SECRET"],
      };
    case "twitter":
      return {
        clientId: process.env.TWITTER_CLIENT_ID || "",
        clientSecret: process.env.TWITTER_CLIENT_SECRET || "",
        envKeys: ["TWITTER_CLIENT_ID", "TWITTER_CLIENT_SECRET"],
      };
    case "linkedin":
      return {
        clientId: process.env.LINKEDIN_CLIENT_ID || "",
        clientSecret: process.env.LINKEDIN_CLIENT_SECRET || "",
        envKeys: ["LINKEDIN_CLIENT_ID", "LINKEDIN_CLIENT_SECRET"],
      };
  }
}

export function isSocialProvider(value: string): value is SocialProvider {
  return (
    value === "google" ||
    value === "facebook" ||
    value === "twitter" ||
    value === "linkedin"
  );
}
