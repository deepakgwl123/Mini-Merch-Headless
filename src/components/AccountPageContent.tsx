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

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/account", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: { customer?: CustomerData | null }) => {
        setCustomer(data.customer ?? null);
      })
      .catch(() => setCustomer(null))
      .finally(() => setLoading(false));
  }, []);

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

  /* ── Logged-Out: Mini-Merch Sign In / Create Account / Forgot Password ── */
  return (
    <div
      className="min-h-[78vh] bg-white py-14 sm:py-20"
      style={{
        backgroundImage:
          'url("https://mini-merch.com/cdn/shop/t/66/assets/page-bg.png?v=4510288657607339231792681899")',
        backgroundRepeat: "repeat",
      }}
    >
      <div className="mx-auto max-w-md px-4">
        <div className="rounded-[26px] bg-white p-8 shadow-[0_10px_40px_rgba(0,0,0,0.08)] sm:p-10">
          <div className="text-center">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#111111] sm:text-3xl">
              {mode === "login"
                ? isAr
                  ? "تسجيل الدخول"
                  : "Sign In"
                : mode === "register"
                  ? isAr
                    ? "إنشاء حساب"
                    : "Create Account"
                  : isAr
                    ? "استعادة كلمة المرور"
                    : "Reset Password"}
            </h1>
            <p className="mt-2 text-sm text-zinc-500">
              {mode === "login"
                ? isAr
                  ? "سجّل الدخول لعرض طلباتك وحسابك."
                  : "Sign in to view your Mini-Merch orders and details."
                : mode === "register"
                  ? isAr
                    ? "أنشئ حساباً جديداً لتتبع طلباتك المخصصة بسهولة."
                    : "Create an account to track your custom merch orders."
                  : isAr
                    ? "أدخل بريدك الإلكتروني وسنرسل لك رابط إعادة التعيين."
                    : "Enter your email and we'll send you a reset link."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {mode === "register" && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-700">
                    {isAr ? "الاسم الأول" : "First Name"}
                  </label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#35C5EF]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-700">
                    {isAr ? "اسم العائلة" : "Last Name"}
                  </label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#35C5EF]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-700">
                {isAr ? "البريد الإلكتروني" : "Email Address"}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#35C5EF]"
              />
            </div>

            {mode !== "recover" && (
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="block text-xs font-semibold text-zinc-700">
                    {isAr ? "كلمة المرور" : "Password"}
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode("recover");
                        setError(null);
                        setNotice(null);
                      }}
                      className="cursor-pointer text-xs font-medium text-[#117C9B] hover:underline"
                    >
                      {isAr ? "نسيت كلمة المرور؟" : "Forgot password?"}
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  minLength={5}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#35C5EF]"
                />
              </div>
            )}

            {error && (
              <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-600">
                {error}
              </p>
            )}
            {notice && (
              <p className="rounded-xl bg-[#DFF6FD] px-3.5 py-2.5 text-xs font-medium text-[#117C9B]">
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full cursor-pointer rounded-xl bg-[#35C5EF] px-6 py-3 text-sm font-bold text-[#111111] transition hover:bg-[#22b3de] disabled:opacity-60"
            >
              {submitting
                ? isAr
                  ? "يرجى الانتظار..."
                  : "Please wait..."
                : mode === "login"
                  ? isAr
                    ? "تسجيل الدخول"
                    : "Sign In"
                  : mode === "register"
                    ? isAr
                      ? "إنشاء حساب"
                      : "Create Account"
                    : isAr
                      ? "إرسال رابط الاستعادة"
                      : "Send Reset Link"}
            </button>
          </form>

          {/* Bottom Mode Switcher */}
          <div className="mt-6 border-t border-zinc-100 pt-5 text-center text-xs text-zinc-600">
            {mode === "login" ? (
              <>
                {isAr ? "ليس لديك حساب؟ " : "Don't have an account? "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setError(null);
                    setNotice(null);
                  }}
                  className="cursor-pointer font-bold text-[#117C9B] hover:underline"
                >
                  {isAr ? "إنشاء حساب" : "Create account"}
                </button>
              </>
            ) : (
              <>
                {isAr ? "لديك حساب بالفعل؟ " : "Already have an account? "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError(null);
                    setNotice(null);
                  }}
                  className="cursor-pointer font-bold text-[#117C9B] hover:underline"
                >
                  {isAr ? "تسجيل الدخول" : "Sign in"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
