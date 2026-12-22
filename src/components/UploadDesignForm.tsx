"use client";

import { useLocale } from "@shopify/hydrogen/react";
import { useRef, useState } from "react";

const COUNTRY_CODES = [
  { label: "United States +1", code: "+1" },
  { label: "Canada +1", code: "+1" },
  { label: "United Kingdom +44", code: "+44" },
  { label: "India +91", code: "+91" },
  { label: "UAE +971", code: "+971" },
  { label: "Saudi Arabia +966", code: "+966" },
  { label: "Australia +61", code: "+61" },
];

const PRODUCT_OPTIONS = [
  "Soft Enamel Pin",
  "Hard Enamel Pin",
  "Acrylic Pin",
  "PVC Pin",
  "Die Struck Pin",
  "LED + Enamel Pin",
  "Printed Pin",
  "Leather Patch",
  "Embroidered Patch",
  "PVC Patch",
  "Die Cut Stickers",
  "Keychains",
  "Magnets",
  "Lanyards",
  "Challenge Coins",
];

const QUANTITY_OPTIONS = [
  "50",
  "100",
  "200",
  "300",
  "500",
  "1,000",
  "2,500",
  "5,000",
  "10,000+",
];

export function UploadDesignForm() {
  const locale = useLocale();
  const isAr = locale.language === "AR";
  const fileInputRef = useRef<HTMLInputElement>(null);
  const notesRef = useRef<HTMLTextAreaElement>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [countryCode, setCountryCode] = useState("United States +1");
  const [phone, setPhone] = useState("");
  const [product, setProduct] = useState("");
  const [quantity, setQuantity] = useState("");
  const [notes, setNotes] = useState("");

  const [uploading, setUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<{
    name: string;
    url: string;
  } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [freeDesignRequested, setFreeDesignRequested] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Upload failed");
      }
      const data = (await res.json()) as { url: string; fileName?: string };
      setUploadedFile({
        name: data.fileName || file.name,
        url: data.url,
      });
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Could not upload design file.",
      );
    } finally {
      setUploading(false);
    }
  };

  const handleRequestFreeDesign = () => {
    setFreeDesignRequested(true);
    if (!notes.trim()) {
      setNotes(
        isAr
          ? "أحتاج مساعدة فريق التصميم لإنشاء تصميم مجاني."
          : "I don't have a design yet — please help me create a FREE design!",
      );
    }
    notesRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div
      className="min-h-[80vh] bg-white py-10 sm:py-14"
      style={{
        backgroundImage:
          'url("https://mini-merch.com/cdn/shop/t/66/assets/page-bg.png?v=4510288657607339231792681899")',
        backgroundRepeat: "repeat",
        backgroundSize: "auto",
      }}
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <h1 className="text-center text-3xl font-semibold tracking-tight text-[#111111] sm:text-4xl">
          {isAr ? "ارفع تصميمك" : "Upload Your Design"}
        </h1>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Quote Form Card */}
          <div className="rounded-sm border border-zinc-300/90 bg-white p-6 shadow-xs sm:p-8 lg:col-span-6">
            {submitted ? (
              <div className="py-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#DFF6FD] text-2xl text-[#117C9B]">
                  ✓
                </div>
                <h2 className="mt-4 text-xl font-bold text-[#111111]">
                  {isAr
                    ? "تم استلام طلب عرض السعر!"
                    : "Quote Request Received!"}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                  {isAr
                    ? `شكراً ${firstName}! سيتواصل معك فريق ميني ميرش قريباً عبر ${email} مع عرض السعر وبروفة التصميم المجانية.`
                    : `Thanks ${firstName}! Our Mini-Merch team will reach out to ${email} shortly with your custom quote and free art proof.`}
                </p>
                {uploadedFile && (
                  <p className="mt-3 text-xs text-zinc-500">
                    {isAr ? "الملف المرفق:" : "Uploaded design:"}{" "}
                    <a
                      href={uploadedFile.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-[#117C9B] underline"
                    >
                      {uploadedFile.name}
                    </a>
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setFirstName("");
                    setLastName("");
                    setEmail("");
                    setCompany("");
                    setPhone("");
                    setProduct("");
                    setQuantity("");
                    setNotes("");
                    setUploadedFile(null);
                  }}
                  className="mt-6 inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#35C5EF] px-6 py-2.5 text-sm font-semibold text-[#111111] transition hover:bg-[#22b3de]"
                >
                  {isAr ? "إرسال طلب آخر" : "Submit Another Quote"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* First Name & Last Name */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="quote-first-name"
                      className="block text-[13px] font-medium text-[#333333]"
                    >
                      {isAr ? "الاسم الأول*" : "First Name*"}
                    </label>
                    <input
                      id="quote-first-name"
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="mt-1.5 w-full rounded-[3px] border border-zinc-300 bg-white px-3 py-2 text-sm text-[#111111] outline-none transition focus:border-[#35C5EF]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="quote-last-name"
                      className="block text-[13px] font-medium text-[#333333]"
                    >
                      {isAr ? "اسم العائلة*" : "Last Name*"}
                    </label>
                    <input
                      id="quote-last-name"
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="mt-1.5 w-full rounded-[3px] border border-zinc-300 bg-white px-3 py-2 text-sm text-[#111111] outline-none transition focus:border-[#35C5EF]"
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div>
                  <label
                    htmlFor="quote-email"
                    className="block text-[13px] font-medium text-[#333333]"
                  >
                    {isAr ? "البريد الإلكتروني*" : "Email Address*"}
                  </label>
                  <input
                    id="quote-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-[3px] border border-zinc-300 bg-white px-3 py-2 text-sm text-[#111111] outline-none transition focus:border-[#35C5EF]"
                  />
                </div>

                {/* Company Name */}
                <div>
                  <label
                    htmlFor="quote-company"
                    className="block text-[13px] font-medium text-[#333333]"
                  >
                    {isAr ? "اسم الشركة*" : "Company Name*"}
                  </label>
                  <input
                    id="quote-company"
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="mt-1.5 w-full rounded-[3px] border border-zinc-300 bg-white px-3 py-2 text-sm text-[#111111] outline-none transition focus:border-[#35C5EF]"
                  />
                </div>

                {/* Phone Number */}
                <div>
                  <label
                    htmlFor="quote-phone"
                    className="block text-[13px] font-medium text-[#333333]"
                  >
                    {isAr ? "رقم الهاتف*" : "Phone Number*"}
                  </label>
                  <div className="mt-1.5 grid grid-cols-12 gap-3">
                    <select
                      aria-label={isAr ? "رمز الدولة" : "Country code"}
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="col-span-6 rounded-[3px] border border-zinc-300 bg-white px-2.5 py-2 text-[13px] text-[#333333] outline-none transition focus:border-[#35C5EF]"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.label} value={c.label}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <input
                      id="quote-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="col-span-6 rounded-[3px] border border-zinc-300 bg-white px-3 py-2 text-sm text-[#111111] outline-none transition focus:border-[#35C5EF]"
                    />
                  </div>
                </div>

                {/* Products */}
                <div>
                  <label
                    htmlFor="quote-product"
                    className="block text-[13px] font-medium text-[#333333]"
                  >
                    {isAr ? "المنتجات*" : "Products*"}
                  </label>
                  <select
                    id="quote-product"
                    required
                    value={product}
                    onChange={(e) => setProduct(e.target.value)}
                    className="mt-1.5 w-full rounded-[3px] border border-zinc-300 bg-white px-3 py-2 text-[13.5px] text-[#333333] outline-none transition focus:border-[#35C5EF]"
                  >
                    <option value="">
                      {isAr ? "يرجى الاختيار" : "Please Select"}
                    </option>
                    {PRODUCT_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quantity */}
                <div>
                  <label
                    htmlFor="quote-quantity"
                    className="block text-[13px] font-medium text-[#333333]"
                  >
                    {isAr ? "الكمية*" : "Quantity*"}
                  </label>
                  <select
                    id="quote-quantity"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="mt-1.5 w-full rounded-[3px] border border-zinc-300 bg-white px-3 py-2 text-[13.5px] text-[#333333] outline-none transition focus:border-[#35C5EF]"
                  >
                    <option value="">
                      {isAr ? "يرجى الاختيار" : "Please Select"}
                    </option>
                    {QUANTITY_OPTIONS.map((qty) => (
                      <option key={qty} value={qty}>
                        {qty}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Additional notes */}
                <div>
                  <label
                    htmlFor="quote-notes"
                    className="block text-[13px] font-medium text-[#333333]"
                  >
                    {isAr ? "ملاحظات إضافية" : "Additional notes"}
                  </label>
                  <textarea
                    id="quote-notes"
                    ref={notesRef}
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-1.5 w-full rounded-[3px] border border-zinc-300 bg-white px-3 py-2 text-sm text-[#111111] outline-none transition focus:border-[#35C5EF]"
                  />
                </div>

                {/* Upload Design */}
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,.pdf,.ai,.eps,.svg,.psd"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-[3px] border border-zinc-300 bg-zinc-50 px-4 py-2 text-[13px] font-medium text-[#222222] transition hover:border-[#35C5EF] hover:bg-[#DFF6FD]/40 disabled:opacity-60"
                  >
                    {uploading
                      ? isAr
                        ? "جاري الرفع..."
                        : "Uploading..."
                      : isAr
                        ? "ارفع التصميم*"
                        : "Upload Design*"}
                  </button>

                  {uploadedFile && (
                    <p className="mt-2 text-xs font-medium text-[#117C9B]">
                      ✓ {uploadedFile.name}
                    </p>
                  )}
                  {uploadError && (
                    <p className="mt-2 text-xs text-red-600">{uploadError}</p>
                  )}
                  {freeDesignRequested && !uploadedFile && (
                    <p className="mt-1.5 text-xs text-zinc-500">
                      {isAr
                        ? "طلب تصميم مجاني مفعّل — يمكنك الإرسال بدون رفع ملف."
                        : "Free design mode active — you can submit without uploading a file."}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full cursor-pointer rounded-md bg-[#35C5EF] px-6 py-3 text-sm font-bold text-[#111111] transition hover:bg-[#22b3de]"
                  >
                    {isAr ? "إرسال طلب عرض السعر" : "Submit"}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right Column: Free Design Callout + Mini-Merch Team Illustration */}
          <div className="flex flex-col items-center lg:col-span-6 lg:items-start lg:pt-2">
            <p className="text-[16px] leading-7 text-[#222222]">
              {isAr
                ? "إذا لم يكن لديك تصميم، سيقوم فريقنا بإنشاء بعض الخيارات لك. "
                : "If you don't have a design, our team will create some options for you. "}
              <button
                type="button"
                onClick={handleRequestFreeDesign}
                className="cursor-pointer font-medium text-[#117C9B] underline decoration-[#117C9B]/50 underline-offset-2 transition hover:text-[#35C5EF]"
              >
                {isAr
                  ? "اضغط هنا لإنشاء تصميم مجاني."
                  : "Click here to create a FREE design."}
              </button>
            </p>

            <div className="mt-8 flex w-full justify-center">
              <img
                src="https://cdn.shopify.com/s/files/1/0661/6468/7082/files/quote-image-new.png?v=1664872483"
                alt="We love Mini-Merch"
                className="max-h-[340px] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
