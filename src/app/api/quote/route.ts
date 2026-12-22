import { NextResponse, type NextRequest } from "next/server";

const QUOTE_METAOBJECT_TYPE = "app--461502611457--quote_request";
const API_VERSION = "2026-10";

interface QuotePayload {
  firstName?: string;
  lastName?: string;
  email?: string;
  company?: string;
  countryCode?: string;
  phone?: string;
  product?: string;
  quantity?: string;
  notes?: string;
  designUrl?: string;
}

async function getAdminToken(storeDomain: string) {
  const clientId = process.env.SHOPIFY_CLIENT_ID;
  const clientSecret = process.env.SHOPIFY_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("Shopify Admin credentials are not configured.");
  }

  const res = await fetch(
    `https://${storeDomain}/admin/oauth/access_token`,
    {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: clientId,
        client_secret: clientSecret,
      }),
    },
  );

  if (!res.ok) {
    throw new Error(`Shopify auth failed (${res.status})`);
  }
  const data = (await res.json()) as { access_token?: string };
  if (!data.access_token) {
    throw new Error("No access token returned by Shopify.");
  }
  return data.access_token;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as QuotePayload;

    const firstName = (body.firstName ?? "").trim();
    const lastName = (body.lastName ?? "").trim();
    const email = (body.email ?? "").trim();

    if (!firstName || !email) {
      return NextResponse.json(
        { error: "First name and email address are required." },
        { status: 400 },
      );
    }

    const storeDomain =
      process.env.SHOPIFY_ADMIN_STORE_DOMAIN ||
      process.env.NEXT_PUBLIC_STORE_DOMAIN;
    if (!storeDomain) {
      return NextResponse.json(
        { error: "Store domain is not configured." },
        { status: 500 },
      );
    }

    const token = await getAdminToken(storeDomain);

    const customerName = `${firstName} ${lastName}`.trim();
    const phoneCombined = [body.countryCode?.trim(), body.phone?.trim()]
      .filter(Boolean)
      .join(" ");
    const rawDesignUrl = (body.designUrl ?? "").trim();
    const isPublicHttpsUrl =
      rawDesignUrl.startsWith("https://") && !rawDesignUrl.includes("localhost");

    const notesParts: string[] = [];
    if (body.notes?.trim()) notesParts.push(body.notes.trim());
    if (rawDesignUrl && !isPublicHttpsUrl) {
      notesParts.push(`Design File: ${rawDesignUrl}`);
    }

    const fields: Array<{ key: string; value: string }> = [
      { key: "customer_name", value: customerName },
      { key: "email", value: email },
      { key: "submitted_at", value: new Date().toISOString() },
    ];
    if (body.company?.trim()) {
      fields.push({ key: "company", value: body.company.trim() });
    }
    if (phoneCombined) {
      fields.push({ key: "phone", value: phoneCombined });
    }
    if (body.product?.trim()) {
      fields.push({ key: "product", value: body.product.trim() });
    }
    if (body.quantity?.trim()) {
      fields.push({ key: "quantity", value: body.quantity.trim() });
    }
    if (notesParts.length > 0) {
      fields.push({ key: "notes", value: notesParts.join("\n\n") });
    }
    if (isPublicHttpsUrl) {
      fields.push({ key: "design_url", value: rawDesignUrl });
    }

    const gqlRes = await fetch(
      `https://${storeDomain}/admin/api/${API_VERSION}/graphql.json`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "X-Shopify-Access-Token": token,
        },
        body: JSON.stringify({
          query: `
            mutation CreateQuoteRequest($metaobject: MetaobjectCreateInput!) {
              metaobjectCreate(metaobject: $metaobject) {
                metaobject {
                  id
                  handle
                }
                userErrors {
                  field
                  message
                }
              }
            }
          `,
          variables: {
            metaobject: {
              type: QUOTE_METAOBJECT_TYPE,
              fields,
            },
          },
        }),
      },
    );

    const json = (await gqlRes.json()) as {
      data?: {
        metaobjectCreate?: {
          metaobject?: { id: string; handle: string } | null;
          userErrors?: Array<{ field?: string[]; message: string }>;
        };
      };
      errors?: Array<{ message: string }>;
    };

    const userErrors = json.data?.metaobjectCreate?.userErrors ?? [];
    if (json.errors?.length || userErrors.length > 0) {
      const msg =
        userErrors[0]?.message ||
        json.errors?.[0]?.message ||
        "Could not save quote request.";
      console.error("Shopify quote save error:", JSON.stringify(json));
      return NextResponse.json({ error: msg }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      id: json.data?.metaobjectCreate?.metaobject?.id,
    });
  } catch (err) {
    console.error("Quote submission failed:", err);
    return NextResponse.json(
      { error: "Could not submit your quote right now. Please try again." },
      { status: 500 },
    );
  }
}
