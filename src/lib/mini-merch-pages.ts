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
      <p>This Privacy Policy governs how Mini Merch collects, uses, maintains, and discloses user information of the website - http://mini-merch.com/. This privacy policy applies to the entire website and all products and services offered by Mini Merch.</p>
      <h4>Web Browser Cookies</h4>
      <p>If you leave a comment on our site you may opt-in to saving your name, email address, and website in cookies. These are for your convenience so that you do not have to fill in your details again when you leave another comment. These cookies will last for one year. If you visit our login page, we will set a temporary cookie to determine if your browser accepts cookies. This cookie contains no personal data and is discarded when you close your browser.</p>
      <p>When you log in, we will also set up several cookies to save your login information and your screen display choices. Login cookies last for two days, and screen options cookies last for a year. If you select “Remember Me”, your login will persist for two weeks. If you log out of your account, the login cookies will be removed. If you edit or publish an article, an additional cookie will be saved in your browser. This cookie includes no personal data and simply indicates the post ID of the article you just edited. It expires after 1 day.</p>
      <h4>Embedded content from other websites</h4>
      <p>Articles on this site may include embedded content (e.g. videos, images, articles, etc.). Embedded content from other websites behaves in the same way as if the visitor has visited the other website. These websites may collect data about you, use cookies, embed additional third-party tracking, and monitor your interaction with that embedded content, including tracking your interaction with the embedded content if you have an account and are logged in to that website.</p>
      <p>If you request a password reset, your IP address will be included in the reset email.</p>
      <h4>Analytics</h4>
      <h4>How long do we retain your data</h4>
      <p>For users that register on our website (if any), we also store the personal information they provide in their user profiles. All users can see, edit, or delete their personal information at any time (except they cannot change their username). Website administrators can also see and edit that information.</p>
      <h4>What rights do you have over your data</h4>
      <p>If you have an account on this site, you can request to receive an exported file of the personal data we hold about you, including any data you have provided to us. You can also request that we erase any personal data we hold about you. This does not include any data we are obliged to keep for administrative, legal, or security purposes.</p>
      <h4>Changes to this privacy policy</h4>
      <p>Made by Mini Merch, has the discretion to alter or update this privacy policy at any time. All changes made will be updated at the bottom of this page. Users are requested to frequently check this page for any changes to stay updated. By acknowledging and agreeing to the privacy policy, you take responsibility to review this privacy policy periodically and become aware of alterations.</p>
      <h4>Your acceptance of these terms</h4>
      <p>By using this website, you indicate your acceptance of this policy. If you do not agree to this policy, please do not use our website. Your continued use of the website - http://mini-merch.com/ following the posting of changes to this policy will be deemed your acceptance of any alteration.</p>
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
    title: "FAQs",
    titleAr: "الأسئلة الشائعة",
    bodyHtml: "",
    faqs: [
      {
        q: "Do you accept returns?",
        a: "Mini Merch does not accept returns on custom merchandise. However, if you have a concern about your order, please send us an email and we’ll make it right.",
      },
      {
        q: "How long does it take to ship my order?",
        a: "Your order shipment and delivery vary based on the product ordered. On average, custom products ship in 3-4 weeks. Rush shipping options are available.",
      },
      {
        q: "Can I cancel my order?",
        a: "Mini-Merch does not accept cancellations for orders. If you want to change the design or layout of your custom order, please send us an email or give us a call.",
      },
      {
        q: "What’s your refund policy?",
        a: "Refund shall be made under the following conditions: • You didn’t receive the order, or the product is damaged. • The quality of the product being delivered is not up to the mark. Mini-Merch will inquire about the defect, and if it is found to be true you will receive a full refund, or the product will be replaced. Please note that you can only request a refund if you witness a service failure. Our customer support will evaluate if your order qualifies for a refund.",
      },
      {
        q: "How can Mini-Merch be contacted?",
        a: "Please call (614) 686-7309 or email us at hello@mini-merch.com",
      },
    ],
  },
};
