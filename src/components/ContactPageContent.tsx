"use client";

import { useLocale } from "@shopify/hydrogen/react";
import { useState } from "react";

export function ContactPageContent() {
  const locale = useLocale();
  const isAr = locale.language === "AR";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div
      className="min-h-[75vh] bg-white py-12 sm:py-16"
      style={{
        backgroundImage:
          'url("https://mini-merch.com/cdn/shop/t/66/assets/page-bg.png?v=4510288657607339231792681899")',
        backgroundRepeat: "repeat",
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-center text-3xl font-semibold tracking-tight text-[#111111] sm:text-4xl">
            {isAr ? "تواصل معنا" : "Contact Us"}
          </h1>
          <p className="mt-3 text-center text-sm text-zinc-600">
            {isAr
              ? "ليس لديك تصميم بعد؟ أخبرنا بفكرتك وسيساعدك فريقنا في إنشاء تصميم مجاني."
              : "Don't have a design yet? Tell us your idea and our team will create free design options for you."}
          </p>

          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            {/* Contact Form */}
            <div className="rounded-sm border border-zinc-300/90 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
              {submitted ? (
                <div className="py-8 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#DFF6FD] text-2xl text-[#117C9B]">
                    ✓
                  </div>
                  <h2 className="mt-4 text-xl font-bold text-[#111111]">
                    {isAr ? "تم إرسال رسالتك!" : "Message Sent!"}
                  </h2>
                  <p className="mt-2 text-sm text-zinc-600">
                    {isAr
                      ? `شكراً ${name}! سنتواصل معك قريباً عبر ${email}.`
                      : `Thanks ${name}! Our team will get back to you shortly at ${email}.`}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName("");
                      setEmail("");
                      setPhone("");
                      setMessage("");
                    }}
                    className="mt-6 inline-flex cursor-pointer items-center justify-center rounded-md bg-[#35C5EF] px-6 py-2.5 text-sm font-bold text-[#111111] transition hover:bg-[#22b3de]"
                  >
                    {isAr ? "إرسال رسالة أخرى" : "Send Another Message"}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-[13px] font-medium text-[#333333]"
                    >
                      {isAr ? "الاسم*" : "Name*"}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1.5 w-full rounded-[3px] border border-zinc-300 bg-white px-3 py-2 text-sm text-[#111111] outline-none transition focus:border-[#35C5EF]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-[13px] font-medium text-[#333333]"
                    >
                      {isAr ? "البريد الإلكتروني*" : "Email*"}
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1.5 w-full rounded-[3px] border border-zinc-300 bg-white px-3 py-2 text-sm text-[#111111] outline-none transition focus:border-[#35C5EF]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-[13px] font-medium text-[#333333]"
                    >
                      {isAr ? "رقم الهاتف" : "Phone Number"}
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1.5 w-full rounded-[3px] border border-zinc-300 bg-white px-3 py-2 text-sm text-[#111111] outline-none transition focus:border-[#35C5EF]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-[13px] font-medium text-[#333333]"
                    >
                      {isAr ? "تفاصيل التصميم أو الرسالة*" : "Design Idea / Message*"}
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="mt-1.5 w-full rounded-[3px] border border-zinc-300 bg-white px-3 py-2 text-sm text-[#111111] outline-none transition focus:border-[#35C5EF]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full cursor-pointer rounded-md bg-[#35C5EF] px-6 py-3 text-sm font-bold text-[#111111] transition hover:bg-[#22b3de]"
                  >
                    {isAr ? "إرسال" : "Send Message"}
                  </button>
                </form>
              )}
            </div>

            {/* Direct Contact Info */}
            <div className="flex flex-col justify-between rounded-sm border border-zinc-200 bg-white/95 p-6 shadow-xs sm:p-8 lg:col-span-5">
              <div className="space-y-5">
                <h2 className="text-lg font-bold text-[#111111]">
                  {isAr ? "معلومات التواصل" : "Get in Touch"}
                </h2>
                <div className="space-y-3 text-sm text-[#333333]">
                  <p>
                    <span className="font-semibold">
                      {isAr ? "الهاتف:" : "Phone:"}
                    </span>{" "}
                    <a
                      href="tel:6146867309"
                      className="text-[#117C9B] hover:underline"
                    >
                      (614) 686-7309
                    </a>
                  </p>
                  <p>
                    <span className="font-semibold">
                      {isAr ? "البريد الإلكتروني:" : "Email:"}
                    </span>{" "}
                    <a
                      href="mailto:hello@mini-merch.com"
                      className="text-[#117C9B] hover:underline"
                    >
                      hello@mini-merch.com
                    </a>
                  </p>
                  <p>
                    <span className="font-semibold">
                      {isAr ? "العنوان:" : "Address:"}
                    </span>{" "}
                    7156 Weddington Rd. #120 Concord, NC 28027
                  </p>
                </div>
              </div>

              <div className="mt-8 flex justify-center">
                <img
                  src="https://cdn.shopify.com/s/files/1/0661/6468/7082/files/quote-image-new.png?v=1664872483"
                  alt="Mini-Merch Support"
                  className="max-h-48 w-auto object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
