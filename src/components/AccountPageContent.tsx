"use client";

import { useLocale } from "@shopify/hydrogen/react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface OrderNode {
  id: string;
  orderNumber: number;
  processedAt: string;
  financialStatus: string;
  fulfillmentStatus: string;
  totalPrice: { amount: string; currencyCode: string };
  lineItems: { nodes: Array<{ title: string; quantity: number }> };
}

interface CustomerData {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;
  defaultAddress?: {
    address1?: string | null;
    address2?: string | null;
    city?: string | null;
    province?: string | null;
    zip?: string | null;
    country?: string | null;
  } | null;
  orders?: { nodes: OrderNode[] };
}

type AuthMode = "login" | "register" | "recover";

export function AccountPageContent() {
  const locale = useLocale();
  const isAr = locale.language === "AR";
  const prefix = locale.pathPrefix;
  const href = (p: string) => (p === "/" ? prefix || "/" : `${prefix}${p}`);

  const [loading, setLoading] = useState(true);
  const [customer, setCustomer] = useState<CustomerData | null>(null);
  const [mode, setMode] = useState<AuthMode>("login");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadAccount = () =>
    fetch("/api/account", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: { customer?: CustomerData | null }) => {
        setCustomer(data.customer ?? null);
      })
      .catch(() => setCustomer(null));

  useEffect(() => {
    loadAccount().finally(() => setLoading(false));

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === "mm_social_auth_success") {
        setError(null);
        setNotice(null);
        void loadAccount();
      } else if (event.data?.type === "mm_social_auth_error") {
        setError(event.data?.message || "Social login failed.");
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const openSocialPopup = (provider: "google" | "facebook" | "twitter" | "linkedin") => {
    setError(null);
    setNotice(null);
    const width = 520;
    const height = 640;
    const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - width) / 2));
    const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - height) / 2));
    window.open(
      `/api/auth/${provider}`,
      "mm_social_login",
      `width=${width},height=${height},left=${left},top=${top},popup=yes,resizable=yes,scrollbars=yes`,
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch("/api/account", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: mode,
          email,
          password,
          firstName,
          lastName,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        customer?: CustomerData | null;
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || "Authentication failed.");
      }

      if (mode === "recover") {
        setNotice(
          isAr
            ? "تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني."
            : "We've sent a password reset link to your email address.",
        );
        return;
      }

      setCustomer(data.customer ?? null);
      setPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setSubmitting(true);
    try {
      await fetch("/api/account", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      });
      setCustomer(null);
      setMode("login");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-24 text-center text-sm text-zinc-500">
        {isAr ? "جاري تحميل الحساب..." : "Loading account..."}
      </div>
    );
  }

  /* ── Logged-In Dashboard ── */
  if (customer) {
    const fullName =
      [customer.firstName, customer.lastName].filter(Boolean).join(" ") ||
      customer.email ||
      "Customer";
    const orders = customer.orders?.nodes ?? [];
    const addr = customer.defaultAddress;

    return (
      <div className="min-h-[75vh] bg-zinc-50/60 py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* Top Welcome Banner */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#DFF6FD] px-6 py-7 sm:px-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#117C9B]">
                {isAr ? "حسابي" : "My Account"}
              </p>
              <h1 className="mt-1 text-2xl font-extrabold text-[#111111] sm:text-3xl">
                {isAr ? `مرحباً، ${fullName}` : `Welcome back, ${fullName}`}
              </h1>
              {customer.email && (
                <p className="mt-1 text-sm text-zinc-600">{customer.email}</p>
              )}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={submitting}
              className="cursor-pointer rounded-full bg-[#111111] px-6 py-2.5 text-xs font-bold text-white transition hover:bg-[#117C9B] disabled:opacity-60"
            >
              {isAr ? "تسجيل الخروج" : "Sign Out"}
            </button>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Left: Order History */}
            <div className="lg:col-span-8">
              <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-2xs sm:p-7">
                <h2 className="text-lg font-bold text-[#111111]">
                  {isAr ? "سجل الطلبات" : "Order History"}
                </h2>

                {orders.length === 0 ? (
                  <div className="mt-6 rounded-2xl bg-zinc-50 px-6 py-10 text-center">
                    <p className="text-sm text-zinc-600">
                      {isAr
                        ? "لم تقم بأي طلبات بعد."
                        : "You haven't placed any orders yet."}
                    </p>
                    <Link
                      href={href("/collections/pins")}
                      className="mt-4 inline-flex items-center justify-center rounded-full bg-[#35C5EF] px-6 py-2.5 text-xs font-bold text-[#111111] transition hover:bg-[#22b3de]"
                    >
                      {isAr ? "ابدأ التسوق ←" : "Start Shopping →"}
                    </Link>
                  </div>
                ) : (
                  <div className="mt-5 divide-y divide-zinc-100">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="flex flex-wrap items-center justify-between gap-4 py-4"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#111111]">
                            #{order.orderNumber}
                          </p>
                          <p className="mt-0.5 text-xs text-zinc-500">
                            {new Date(order.processedAt).toLocaleDateString(
                              isAr ? "ar-US" : "en-US",
                              { year: "numeric", month: "short", day: "numeric" },
                            )}
                          </p>
                          <p className="mt-1 text-xs text-zinc-600">
                            {order.lineItems.nodes
                              .map((li) => `${li.title} × ${li.quantity}`)
                              .join(", ")}
                          </p>
                        </div>
                        <div className="text-end">
                          <p className="text-sm font-bold text-[#111111]">
                            {new Intl.NumberFormat(isAr ? "ar-US" : "en-US", {
                              style: "currency",
                              currency: order.totalPrice.currencyCode || "USD",
                            }).format(Number(order.totalPrice.amount))}
                          </p>
                          <span className="mt-1 inline-block rounded-full bg-[#DFF6FD] px-2.5 py-0.5 text-[11px] font-semibold text-[#117C9B]">
                            {order.fulfillmentStatus || order.financialStatus}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right: Profile, Address & Quick Links */}
            <div className="space-y-6 lg:col-span-4">
              <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-2xs">
                <h2 className="text-base font-bold text-[#111111]">
                  {isAr ? "تفاصيل الحساب" : "Account Details"}
                </h2>
                <div className="mt-4 space-y-2 text-sm text-zinc-600">
                  <p className="font-semibold text-[#111111]">{fullName}</p>
                  {customer.email && <p>{customer.email}</p>}
                  {customer.phone && <p>{customer.phone}</p>}
                  {addr ? (
                    <p className="pt-2 text-xs leading-relaxed text-zinc-500">
                      {[
                        addr.address1,
                        addr.address2,
                        [addr.city, addr.province, addr.zip]
                          .filter(Boolean)
                          .join(", "),
                        addr.country,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  ) : (
                    <p className="pt-2 text-xs text-zinc-400">
                      {isAr
                        ? "لا يوجد عنوان محفوظ بعد."
                        : "No saved shipping address yet."}
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-2xs">
                <h2 className="text-base font-bold text-[#111111]">
                  {isAr ? "روابط سريعة" : "Quick Links"}
                </h2>
                <div className="mt-3 flex flex-col gap-2 text-sm">
                  <Link
                    href={href("/wishlist")}
                    className="rounded-xl px-3 py-2 font-medium text-zinc-700 transition hover:bg-[#DFF6FD]/60 hover:text-[#117C9B]"
                  >
                    {isAr ? "المفضلة" : "My Wishlist →"}
                  </Link>
                  <Link
                    href={href("/pages/upload-your-design")}
                    className="rounded-xl px-3 py-2 font-medium text-zinc-700 transition hover:bg-[#DFF6FD]/60 hover:text-[#117C9B]"
                  >
                    {isAr ? "ارفع تصميمك" : "Upload Your Design →"}
                  </Link>
                  <Link
                    href={href("/pages/contact")}
                    className="rounded-xl px-3 py-2 font-medium text-zinc-700 transition hover:bg-[#DFF6FD]/60 hover:text-[#117C9B]"
                  >
                    {isAr ? "تواصل معنا" : "Contact Support →"}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ── Logged-Out: Exact Live Mini-Merch Tabbed Card (LOGIN | CREATE ACCOUNT) ── */
  return (
    <div className="min-h-[75vh] bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-[540px] px-4">
        <div className="overflow-hidden border border-zinc-200/90 bg-white shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
          {/* Top Split Tabs: LOGIN | CREATE ACCOUNT */}
          <div className="grid grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
                setNotice(null);
              }}
              className={`cursor-pointer py-4 text-center text-xs font-extrabold uppercase tracking-wider transition ${
                mode === "login" || mode === "recover"
                  ? "bg-white text-[#111111]"
                  : "bg-[#EAEAEA] text-[#666666] hover:text-[#111111]"
              }`}
            >
              {isAr ? "تسجيل الدخول" : "LOGIN"}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
                setNotice(null);
              }}
              className={`cursor-pointer py-4 text-center text-xs font-extrabold uppercase tracking-wider transition ${
                mode === "register"
                  ? "bg-white text-[#111111]"
                  : "bg-[#EAEAEA] text-[#666666] hover:text-[#111111]"
              }`}
            >
              {isAr ? "إنشاء حساب" : "CREATE ACCOUNT"}
            </button>
          </div>

          <div className="px-8 py-10 sm:px-11 sm:py-12">
            <form onSubmit={handleSubmit} className="space-y-6">
              {mode === "register" && (
                <div className="grid grid-cols-2 gap-5">
                  <input
                    type="text"
                    required
                    placeholder={isAr ? "الاسم الأول" : "First Name"}
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full border-b border-zinc-200 bg-transparent pb-2.5 text-[15px] text-[#222222] placeholder:text-zinc-400 outline-none transition focus:border-[#111111]"
                  />
                  <input
                    type="text"
                    required
                    placeholder={isAr ? "اسم العائلة" : "Last Name"}
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full border-b border-zinc-200 bg-transparent pb-2.5 text-[15px] text-[#222222] placeholder:text-zinc-400 outline-none transition focus:border-[#111111]"
                  />
                </div>
              )}

              <div>
                <input
                  type="email"
                  required
                  placeholder={isAr ? "البريد الإلكتروني" : "Email"}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border-b border-zinc-200 bg-transparent pb-2.5 text-[15px] text-[#222222] placeholder:text-zinc-400 outline-none transition focus:border-[#111111]"
                />
              </div>

              {mode !== "recover" && (
                <div>
                  <div className="flex items-center border-b border-zinc-200 transition focus-within:border-[#111111]">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={5}
                      placeholder={isAr ? "كلمة المرور" : "Password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-transparent pb-2.5 text-[15px] text-[#222222] placeholder:text-zinc-400 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="mb-1.5 ms-3 shrink-0 cursor-pointer border-s border-zinc-200 ps-4 text-xs font-medium text-zinc-600 transition hover:text-[#111111]"
                    >
                      {showPassword
                        ? isAr
                          ? "إخفاء"
                          : "Hide"
                        : isAr
                          ? "إظهار"
                          : "Show"}
                    </button>
                  </div>

                  {mode === "login" && (
                    <div className="mt-2.5 text-end">
                      <button
                        type="button"
                        onClick={() => {
                          setMode("recover");
                          setError(null);
                          setNotice(null);
                        }}
                        className="cursor-pointer text-xs text-zinc-500 transition hover:text-[#111111] hover:underline"
                      >
                        {isAr ? "نسيت كلمة المرور؟" : "Forgot your password?"}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {mode === "recover" && (
                <div className="text-end">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("login");
                      setError(null);
                      setNotice(null);
                    }}
                    className="cursor-pointer text-xs text-zinc-500 transition hover:text-[#111111] hover:underline"
                  >
                    {isAr ? "العودة لتسجيل الدخول" : "Back to Login"}
                  </button>
                </div>
              )}

              {error && (
                <p className="rounded bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {error}
                </p>
              )}
              {notice && (
                <p className="rounded bg-[#DFF6FD] px-3 py-2 text-xs font-medium text-[#117C9B]">
                  {notice}
                </p>
              )}

              {/* Outlined Black CTA Button (exact live Mini-Merch style) */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full cursor-pointer border-[1.5px] border-[#111111] bg-white px-6 py-3.5 text-xs font-extrabold uppercase tracking-wider text-[#111111] transition hover:bg-[#111111] hover:text-white disabled:opacity-60"
              >
                {submitting
                  ? isAr
                    ? "يرجى الانتظار..."
                    : "PLEASE WAIT..."
                  : mode === "login"
                    ? isAr
                      ? "تسجيل الدخول"
                      : "SIGN IN"
                    : mode === "register"
                      ? isAr
                        ? "إنشاء حساب"
                        : "CREATE AN ACCOUNT"
                      : isAr
                        ? "إرسال رابط الاستعادة"
                        : "RESET PASSWORD"}
              </button>
            </form>

            {/* OR Divider */}
            <div className="my-8 flex items-center gap-4">
              <span className="h-px flex-1 bg-zinc-400" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-700">
                {isAr ? "أو" : "OR"}
              </span>
              <span className="h-px flex-1 bg-zinc-400" />
            </div>

            {/* 2x2 Social Login Buttons (Google, Facebook, Twitter, LinkedIn) */}
            <div className="grid grid-cols-2 gap-2.5">
              {[
                {
                  id: "google" as const,
                  name: "Google",
                  bg: "bg-[#4285F4] hover:bg-[#3374e0]",
                  icon: (
                    <span className="text-base font-extrabold leading-none">
                      G
                    </span>
                  ),
                },
                {
                  id: "facebook" as const,
                  name: "Facebook",
                  bg: "bg-[#4A68AD] hover:bg-[#3e5896]",
                  icon: (
                    <span className="text-base font-extrabold leading-none">
                      f
                    </span>
                  ),
                },
                {
                  id: "twitter" as const,
                  name: "Twitter",
                  bg: "bg-[#4AA9F0] hover:bg-[#3698e3]",
                  icon: (
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path d="M22.46 6c-.77.35-1.6.58-2.46.69a4.3 4.3 0 0 0 1.88-2.38 8.59 8.59 0 0 1-2.72 1.04 4.28 4.28 0 0 0-7.29 3.9A12.14 12.14 0 0 1 3.15 4.9a4.28 4.28 0 0 0 1.32 5.71 4.24 4.24 0 0 1-1.94-.54v.05a4.28 4.28 0 0 0 3.43 4.2 4.3 4.3 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.97A8.58 8.58 0 0 1 2 19.54a12.1 12.1 0 0 0 6.56 1.92c7.88 0 12.2-6.53 12.2-12.2 0-.19 0-.37-.01-.56A8.72 8.72 0 0 0 22.46 6z" />
                    </svg>
                  ),
                },
                {
                  id: "linkedin" as const,
                  name: "LinkedIn",
                  bg: "bg-[#3179B1] hover:bg-[#27689b]",
                  icon: (
                    <span className="text-sm font-extrabold leading-none">
                      in
                    </span>
                  ),
                },
              ].map((social) => (
                <button
                  key={social.id}
                  type="button"
                  onClick={() => openSocialPopup(social.id)}
                  className={`flex cursor-pointer items-center justify-center gap-2.5 rounded-[4px] px-4 py-2.5 text-sm font-medium text-white transition ${social.bg}`}
                >
                  {social.icon}
                  <span>{social.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
