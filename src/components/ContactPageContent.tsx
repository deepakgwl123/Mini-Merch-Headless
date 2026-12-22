"use client";

import { useLocale } from "@shopify/hydrogen/react";
import { useState } from "react";

export function ContactPageContent() {
  const locale = useLocale();
  const isAr = locale.language === "AR";

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phone,
          message,
        }),
      });
      if (!res.ok) {
        const errJson = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(
          errJson?.error || "Could not send your message. Please try again.",
        );
      }
      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Could not send your message. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-[80vh] bg-white py-12 sm:py-16"
      style={{
        backgroundImage:
          'url("https://mini-merch.com/cdn/shop/t/66/assets/page-bg.png?v=4510288657607339231792681899")',
        backgroundRepeat: "repeat",
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <h1 className="text-center text-3xl font-semibold tracking-tight text-[#222222] sm:text-4xl">
          {isAr ? "تواصل معنا" : "Get In Touch With Us"}
        </h1>

        <div className="mx-auto mt-12 grid max-w-5xl items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Teal Envelope Illustrations (exact live mini-merch.com/pages/contact) */}
          <div className="relative flex flex-col items-center justify-center lg:col-span-6">
            <img
              src="https://mini-merch.com/cdn/shop/files/envelope-large_596x596.png?v=1664875986"
              alt="Contact Mini-Merch"
              className="w-80 max-w-full object-contain sm:w-[430px]"
            />
            <img
              src="https://mini-merch.com/cdn/shop/files/envelope-small_292x292.png?v=1664875991"
              alt=""
              aria-hidden="true"
              className="-mt-8 ms-36 w-36 object-contain sm:w-44"
            />
          </div>

          {/* Right Column: Soft Elevated White Card with Bottom-Border Underline Inputs */}
          <div className="rounded-[26px] bg-white p-8 shadow-[0_10px_40px_rgba(0,0,0,0.08)] sm:p-10 lg:col-span-6">
            {submitted ? (
              <div className="py-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#DFF6FD] text-2xl text-[#117C9B]">
                  ✓
                </div>
                <h2 className="mt-4 text-xl font-bold text-[#111111]">
                  {isAr ? "تم إرسال رسالتك!" : "Message Sent!"}
                </h2>
                <p className="mt-2 text-sm text-zinc-600">
                  {isAr
                    ? `شكراً ${firstName}! سيتواصل معك فريق ميني ميرش قريباً عبر ${email}.`
                    : `Thanks ${firstName}! Our Mini-Merch team will get back to you shortly at ${email}.`}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setFirstName("");
                    setLastName("");
                    setEmail("");
                    setPhone("");
                    setMessage("");
                  }}
                  className="mt-6 inline-flex cursor-pointer items-center justify-center rounded-xl bg-[#35C5EF] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#22b3de]"
                >
                  {isAr ? "إرسال رسالة أخرى" : "Send Another Message"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label
                    htmlFor="contact-first-name"
                    className="block text-[15px] font-medium text-[#333333]"
                  >
                    {isAr ? "الاسم الأول" : "First Name"}{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-first-name"
                    type="text"
                    required
                    placeholder={isAr ? "الاسم" : "Name"}
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="mt-2 w-full border-b border-zinc-200 bg-transparent pb-2.5 text-[15px] text-[#222222] placeholder:text-zinc-400 outline-none transition focus:border-[#35C5EF]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-last-name"
                    className="block text-[15px] font-medium text-[#333333]"
                  >
                    {isAr ? "اسم العائلة" : "Last Name"}{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-last-name"
                    type="text"
                    required
                    placeholder={isAr ? "اسم العائلة" : "Last Name"}
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="mt-2 w-full border-b border-zinc-200 bg-transparent pb-2.5 text-[15px] text-[#222222] placeholder:text-zinc-400 outline-none transition focus:border-[#35C5EF]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-[15px] font-medium text-[#333333]"
                  >
                    {isAr ? "البريد الإلكتروني" : "Email"}{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    placeholder={isAr ? "البريد الإلكتروني" : "Email"}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-2 w-full border-b border-zinc-200 bg-transparent pb-2.5 text-[15px] text-[#222222] placeholder:text-zinc-400 outline-none transition focus:border-[#35C5EF]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-[15px] font-medium text-[#333333]"
                  >
                    {isAr ? "رقم الهاتف" : "Phone"}{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    placeholder={isAr ? "رقم الهاتف" : "Phone"}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-2 w-full border-b border-zinc-200 bg-transparent pb-2.5 text-[15px] text-[#222222] placeholder:text-zinc-400 outline-none transition focus:border-[#35C5EF]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-[15px] font-medium text-[#333333]"
                  >
                    {isAr ? "الرسالة" : "Message"}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    placeholder={isAr ? "الرسالة" : "Message"}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="mt-2 w-full resize-none border-b border-zinc-200 bg-transparent pb-2.5 text-[15px] text-[#222222] placeholder:text-zinc-400 outline-none transition focus:border-[#35C5EF]"
                  />
                </div>

                {submitError && (
                  <p className="text-xs font-medium text-red-600">
                    {submitError}
                  </p>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-[#35C5EF] px-8 py-3.5 text-[15px] font-semibold text-white shadow-xs transition hover:bg-[#22b3de] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting
                      ? isAr
                        ? "جاري الإرسال..."
                        : "Sending..."
                      : isAr
                        ? "إرسال الرسالة"
                        : "Send Message"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
