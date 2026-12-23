export interface MiniMerchPageData {
  handle: string;
  title: string;
  titleAr: string;
  bodyHtml: string;
  faqs?: { q: string; a: string }[];
}

export const MINI_MERCH_PAGES: Record<string, MiniMerchPageData> = {
  "privacy-policy": {
    handle: "privacy-policy",
    title: "Privacy Policy",
    titleAr: "سياسة الخصوصية",
    bodyHtml: `
      <p>Mini-Merch ("we," "our," or "us") respects your privacy and is committed to protecting the personal information you share with us when you visit our website, request a custom quote, or place an order.</p>
      <h2>Information We Collect</h2>
      <p>When you place an order, upload artwork, or submit a contact or quote form, we may collect your name, email address, phone number, shipping and billing addresses, payment details (processed securely via Shopify Payments / PayPal / Shop Pay), and uploaded design files.</p>
      <h2>How We Use Your Information</h2>
      <ul>
        <li>To process, manufacture, and ship your custom merchandise orders.</li>
        <li>To send digital artwork proofs, production updates, and tracking numbers.</li>
        <li>To respond to customer service inquiries and custom quote requests.</li>
        <li>To prevent fraud and improve our storefront experience.</li>
      </ul>
      <h2>Data Sharing & Security</h2>
      <p>We never sell your personal data. We share information only with trusted fulfillment, payment, and shipping partners required to complete your order. All transactions are encrypted via industry-standard SSL/TLS.</p>
      <h2>Contact Us</h2>
      <p>For privacy questions or data deletion requests, contact us at <strong>7156 Weddington Rd. #120, Concord, NC 28027</strong> or call <strong>(614) 686-7309</strong>.</p>
    `,
  },
  "shipping-returns": {
    handle: "shipping-returns",
    title: "Shipping + Returns",
    titleAr: "الشحن والإرجاع",
    bodyHtml: `
      <h2>Production & Turnaround Times</h2>
      <p>Because every Mini-Merch order is custom-made to your artwork specifications, production begins once you approve your free digital proof:</p>
      <ul>
        <li><strong>Custom Vinyl Stickers & Magnets:</strong> 5–7 business days production + shipping.</li>
        <li><strong>Custom Enamel Pins, Patches, Keychains & PVC Charms:</strong> 12–16 business days production + shipping.</li>
      </ul>
      <h2>Free Shipping (USA Only)</h2>
      <p>We offer <strong>Free Standard Shipping</strong> on qualifying U.S. orders using promo code <strong>FREE_SHIPPING</strong> at checkout. Expedited air shipping options are available upon request for rush event deadlines.</p>
      <h2>Tracking Your Order</h2>
      <p>As soon as your custom merchandise leaves our facility, you will receive an automated email with your carrier tracking number.</p>
      <h2>Returns & Replacements</h2>
      <p>Custom-manufactured products cannot be returned for buyer's remorse once production has started. However, if your order arrives damaged, misprinted, or different from your approved digital proof, contact us within <strong>14 days of delivery</strong> and we will remake or refund it promptly.</p>
    `,
  },
  "return-refund-policy": {
    handle: "return-refund-policy",
    title: "Return & Refund Policy",
    titleAr: "سياسة الاسترداد والإرجاع",
    bodyHtml: `
      <p>At Mini-Merch, we stand behind the quality of every pin, patch, sticker, keychain, and magnet we produce.</p>
      <h2>Custom Order Guarantee</h2>
      <p>Every custom order includes a <strong>free digital artwork proof</strong> before production begins. Because custom items are made specifically for your brand or event, orders cannot be cancelled or refunded once you approve the proof and production starts.</p>
      <h2>Damaged or Defective Items</h2>
      <p>If your items arrive damaged in transit or have a manufacturing defect that differs from your approved proof:</p>
      <ul>
        <li>Email or contact us within <strong>14 days of receiving your order</strong> with your order number and clear photos of the issue.</li>
        <li>Our quality team will review your claim within 1–2 business days.</li>
        <li>Approved claims will be resolved with a <strong>free rush replacement</strong> or a <strong>full/partial refund</strong> to your original payment method.</li>
      </ul>
      <h2>Refund Processing</h2>
      <p>Approved refunds are processed back to your original payment method within 5–7 business days depending on your bank or card issuer.</p>
    `,
  },
  "terms-conditions": {
    handle: "terms-conditions",
    title: "Terms & Conditions",
    titleAr: "الشروط والأحكام",
    bodyHtml: `
      <p>Welcome to Mini-Merch. By accessing or purchasing from our website, you agree to be bound by the following Terms & Conditions.</p>
      <h2>Artwork & Intellectual Property</h2>
      <p>By uploading artwork or logos to Mini-Merch, you confirm that you own the rights or have permission to reproduce the design. Mini-Merch reserves the right to decline orders that infringe on third-party copyrights or trademarks.</p>
      <h2>Digital Proofs & Color Matching</h2>
      <p>We provide digital proofs for your approval prior to manufacturing. While we match Pantone colors as closely as possible, slight variations may occur between digital screens and physical materials such as enamel, PVC, leather, or vinyl.</p>
      <h2>Pricing & Payment</h2>
      <p>All prices are listed in USD unless otherwise selected. Full payment is required before custom production begins. Promotional codes (such as <code>FREE_SHIPPING</code>) apply only to eligible orders.</p>
      <h2>Limitation of Liability</h2>
      <p>Mini-Merch is not liable for indirect or consequential damages resulting from shipping carrier delays beyond our control. If you have an event deadline, please notify our team when placing your order.</p>
    `,
  },
  faqs: {
    handle: "faqs",
    title: "Frequently Asked Questions",
    titleAr: "الأسئلة الشائعة",
    bodyHtml: "",
    faqs: [
      {
        q: "What is the minimum order quantity (MOQ)?",
        a: "Most custom stickers and magnets start at just 50 pieces, while custom enamel pins, patches, keychains, and PVC charms typically start at 50–100 pieces depending on the style.",
      },
      {
        q: "Do I get to see a proof before production starts?",
        a: "Yes! Every custom order includes a free digital artwork proof with exact dimensions, plating/material details, and Pantone color callouts. Nothing goes into production until you approve it.",
      },
      {
        q: "What file formats do you accept for artwork?",
        a: "Vector files (.AI, .EPS, .SVG, .PDF) are ideal, but high-resolution .PNG or .JPG files (300 DPI+) also work great. Our art team will help prep your file for production.",
      },
      {
        q: "How long does production and shipping take?",
        a: "Custom vinyl stickers ship in 5–7 business days after proof approval. Custom enamel pins, embroidered/PVC/leather patches, keychains, and shoe charms typically take 12–16 business days.",
      },
      {
        q: "Do you offer free shipping?",
        a: "Yes! Use code FREE_SHIPPING at checkout for free standard shipping within the USA on qualifying orders.",
      },
      {
        q: "Can I add custom backings, packaging, or special finishes?",
        a: "Absolutely! You can customize rubber clutches, magnet backs, deluxe clutches, glitter enamel, glow-in-the-dark, epoxy domes, and custom backing cards directly on the product page or via our Upload Your Design quote form.",
      },
    ],
  },
};
