import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

import { storefrontConfig } from "@/lib/config";
import { SOCIAL_COOKIE, verifySocialSession } from "@/lib/social-auth";

const CUSTOMER_COOKIE = "mm_customer_token";
const API_VERSION = "2026-10";

async function storefrontGraphql<T = Record<string, unknown>>(
  query: string,
  variables: Record<string, unknown> = {},
): Promise<{ data?: T; errors?: Array<{ message: string }> }> {
  const domain = storefrontConfig.storeDomain;
  const token = storefrontConfig.publicStorefrontToken;
  if (!domain || !token) {
    throw new Error("Storefront API is not configured.");
  }

  const res = await fetch(`https://${domain}/api/${API_VERSION}/graphql.json`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "X-Shopify-Storefront-Access-Token": token,
    },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });

  return (await res.json()) as { data?: T; errors?: Array<{ message: string }> };
}

const CUSTOMER_QUERY = `
  query GetCustomer($token: String!) {
    customer(customerAccessToken: $token) {
      id
      firstName
      lastName
      email
      phone
      defaultAddress {
        id
        address1
        address2
        city
        province
        zip
        country
      }
      orders(first: 10, sortKey: PROCESSED_AT, reverse: true) {
        nodes {
          id
          orderNumber
          processedAt
          financialStatus
          fulfillmentStatus
          totalPrice {
            amount
            currencyCode
          }
          lineItems(first: 5) {
            nodes {
              title
              quantity
            }
          }
        }
      }
    }
  }
`;

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(CUSTOMER_COOKIE)?.value;
    if (token) {
      const { data } = await storefrontGraphql<{ customer: unknown }>(
        CUSTOMER_QUERY,
        { token },
      );

      if (data?.customer) {
        return NextResponse.json({ customer: data.customer });
      }
      cookieStore.delete(CUSTOMER_COOKIE);
    }

    const socialUser = verifySocialSession(
      cookieStore.get(SOCIAL_COOKIE)?.value,
    );
    if (socialUser) {
      return NextResponse.json({
        customer: {
          id: `social:${socialUser.provider}:${socialUser.email}`,
          firstName: socialUser.firstName,
          lastName: socialUser.lastName,
          email: socialUser.email,
          phone: null,
          defaultAddress: null,
          orders: { nodes: [] },
        },
      });
    }

    return NextResponse.json({ customer: null });
  } catch (err) {
    console.error("Account GET error:", err);
    return NextResponse.json({ customer: null });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      action?: "login" | "register" | "recover" | "logout";
      email?: string;
      password?: string;
      firstName?: string;
      lastName?: string;
    };

    const cookieStore = await cookies();

    if (body.action === "logout") {
      const token = cookieStore.get(CUSTOMER_COOKIE)?.value;
      if (token) {
        await storefrontGraphql(
          `mutation Logout($token: String!) {
            customerAccessTokenDelete(customerAccessToken: $token) {
              deletedAccessToken
            }
          }`,
          { token },
        ).catch(() => null);
      }
      cookieStore.delete(CUSTOMER_COOKIE);
      cookieStore.delete(SOCIAL_COOKIE);
      return NextResponse.json({ ok: true });
    }

    if (body.action === "recover") {
      const email = (body.email ?? "").trim();
      if (!email) {
        return NextResponse.json(
          { error: "Please enter your email address." },
          { status: 400 },
        );
      }
      const { data } = await storefrontGraphql<{
        customerRecover?: {
          customerUserErrors?: Array<{ message: string }>;
        };
      }>(
        `mutation Recover($email: String!) {
          customerRecover(email: $email) {
            customerUserErrors { message }
          }
        }`,
        { email },
      );
      const errMsg = data?.customerRecover?.customerUserErrors?.[0]?.message;
      if (errMsg) {
        return NextResponse.json({ error: errMsg }, { status: 400 });
      }
      return NextResponse.json({ ok: true });
    }

    if (body.action === "register") {
      const email = (body.email ?? "").trim();
      const password = body.password ?? "";
      const firstName = (body.firstName ?? "").trim();
      const lastName = (body.lastName ?? "").trim();

      if (!email || !password) {
        return NextResponse.json(
          { error: "Email and password are required." },
          { status: 400 },
        );
      }

      const { data: createData } = await storefrontGraphql<{
        customerCreate?: {
          customer?: { id: string } | null;
          customerUserErrors?: Array<{ message: string }>;
        };
      }>(
        `mutation Register($input: CustomerCreateInput!) {
          customerCreate(input: $input) {
            customer { id }
            customerUserErrors { message }
          }
        }`,
        { input: { email, password, firstName, lastName } },
      );

      const createErr =
        createData?.customerCreate?.customerUserErrors?.[0]?.message;
      if (createErr) {
        return NextResponse.json({ error: createErr }, { status: 400 });
      }
      // Fall through to auto-login after registration
    }

    // Login (for both "login" and post-"register")
    const email = (body.email ?? "").trim();
    const password = body.password ?? "";
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 },
      );
    }

    const { data: loginData } = await storefrontGraphql<{
      customerAccessTokenCreate?: {
        customerAccessToken?: {
          accessToken: string;
          expiresAt: string;
        } | null;
        customerUserErrors?: Array<{ message: string }>;
      };
    }>(
      `mutation Login($input: CustomerAccessTokenCreateInput!) {
        customerAccessTokenCreate(input: $input) {
          customerAccessToken {
            accessToken
            expiresAt
          }
          customerUserErrors { message }
        }
      }`,
      { input: { email, password } },
    );

    const loginErr =
      loginData?.customerAccessTokenCreate?.customerUserErrors?.[0]?.message;
    const accessToken =
      loginData?.customerAccessTokenCreate?.customerAccessToken?.accessToken;
    const expiresAt =
      loginData?.customerAccessTokenCreate?.customerAccessToken?.expiresAt;

    if (loginErr || !accessToken) {
      return NextResponse.json(
        { error: loginErr || "Invalid email or password." },
        { status: 401 },
      );
    }

    cookieStore.set(CUSTOMER_COOKIE, accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: expiresAt ? new Date(expiresAt) : undefined,
    });

    const { data: customerData } = await storefrontGraphql<{
      customer: unknown;
    }>(CUSTOMER_QUERY, { token: accessToken });

    return NextResponse.json({
      ok: true,
      customer: customerData?.customer ?? null,
    });
  } catch (err) {
    console.error("Account POST error:", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
