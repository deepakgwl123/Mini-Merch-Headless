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
    title: "Returns Policy",
    titleAr: "الشحن والإرجاع",
    bodyHtml: `
      <p>Mini-Merch offers you a 30 day no-questions-asked return option. Our supplies are of the best quality and highly customizable. In case you received damaged merch, wrong or not as described with your order, we will take full responsibility, and we will resolve it in the most convenient way for you.</p>
      <p>To return your product, write us an email at <a href="mailto:hello@mini-merch.com">hello@mini-merch.com</a> and send us a receipt or proof of purchase.</p>
      <p>We accept returns for packed/unused items.</p>
      <p>Write us an email or call us at <a href="tel:+16146867309">(614) 686-7309</a> and one of our customer representatives will be in touch with you within 24-48 hours with a prepaid shipping label. We make sure that the sticker, pins, patches, or any other products are delivered to you in the best condition possible. However, if you receive wrong or damaged merch, send in your return request on the return request page, and we will get back to you with instructions and a prepaid label for your return.</p>
      <p>To be eligible for a return, the items must be packed or unused and in the same condition that you received them. If they are unpacked, repack the item in the original packaging.</p>
      <p>Please make sure that:</p>
      <ul>
        <li>The items were purchased in the last 30 days</li>
        <li>The items are unused</li>
        <li>The product itself or the final product is different than the one you ordered.</li>
      </ul>
      <h4>Please Pay Attention</h4>
      <p>Please note that shipping costs are non-refundable. Depending on your residential area, the time it may take for your return product to reach us may vary. Consider using a trackable shipping service or purchasing shipping insurance as we don’t guarantee that we will receive your returned item.</p>
      <h4>Refunds</h4>
      <p>You are eligible for getting a full refund for your order if you don’t receive the shipment updates in 30 days after you place your order with us. Credit card refunds can take a longer time, probably one to three weeks.</p>
      <p>If you still haven’t received a refund after a few weeks of payment processing, please let us know via email or telephone, and we’ll do everything we can to resolve that for you.</p>
      <h4>Late or Missing Refunds</h4>
      <p>In case you haven’t received your refund amount, please check your bank account before sending in a new request. Contact your credit card company as it might take some time before your refund is officially reflected in your bank account. If you’ve done all of this and you still have not received the amount, please contact us at <a href="mailto:hello@mini-merch.com">hello@mini-merch.com</a> or <a href="tel:+16146867309">(614) 686-7309</a>.</p>
    `,
  },
  returns: {
    handle: "returns",
    title: "Returns Policy",
    titleAr: "سياسة الإرجاع",
    bodyHtml: `
      <p>Mini-Merch offers you a 30 day no-questions-asked return option. Our supplies are of the best quality and highly customizable. In case you received damaged merch, wrong or not as described with your order, we will take full responsibility, and we will resolve it in the most convenient way for you.</p>
      <p>To return your product, write us an email at <a href="mailto:hello@mini-merch.com">hello@mini-merch.com</a> and send us a receipt or proof of purchase.</p>
      <p>We accept returns for packed/unused items.</p>
      <p>Write us an email or call us at <a href="tel:+16146867309">(614) 686-7309</a> and one of our customer representatives will be in touch with you within 24-48 hours with a prepaid shipping label. We make sure that the sticker, pins, patches, or any other products are delivered to you in the best condition possible. However, if you receive wrong or damaged merch, send in your return request on the return request page, and we will get back to you with instructions and a prepaid label for your return.</p>
      <p>To be eligible for a return, the items must be packed or unused and in the same condition that you received them. If they are unpacked, repack the item in the original packaging.</p>
      <p>Please make sure that:</p>
      <ul>
        <li>The items were purchased in the last 30 days</li>
        <li>The items are unused</li>
        <li>The product itself or the final product is different than the one you ordered.</li>
      </ul>
      <h4>Please Pay Attention</h4>
      <p>Please note that shipping costs are non-refundable. Depending on your residential area, the time it may take for your return product to reach us may vary. Consider using a trackable shipping service or purchasing shipping insurance as we don’t guarantee that we will receive your returned item.</p>
      <h4>Refunds</h4>
      <p>You are eligible for getting a full refund for your order if you don’t receive the shipment updates in 30 days after you place your order with us. Credit card refunds can take a longer time, probably one to three weeks.</p>
      <p>If you still haven’t received a refund after a few weeks of payment processing, please let us know via email or telephone, and we’ll do everything we can to resolve that for you.</p>
      <h4>Late or Missing Refunds</h4>
      <p>In case you haven’t received your refund amount, please check your bank account before sending in a new request. Contact your credit card company as it might take some time before your refund is officially reflected in your bank account. If you’ve done all of this and you still have not received the amount, please contact us at <a href="mailto:hello@mini-merch.com">hello@mini-merch.com</a> or <a href="tel:+16146867309">(614) 686-7309</a>.</p>
    `,
  },
  "return-refund-policy": {
    handle: "return-refund-policy",
    title: "Returns Policy",
    titleAr: "سياسة الاسترداد والإرجاع",
    bodyHtml: `
      <p>Mini-Merch offers you a 30 day no-questions-asked return option. Our supplies are of the best quality and highly customizable. In case you received damaged merch, wrong or not as described with your order, we will take full responsibility, and we will resolve it in the most convenient way for you.</p>
      <p>To return your product, write us an email at <a href="mailto:hello@mini-merch.com">hello@mini-merch.com</a> and send us a receipt or proof of purchase.</p>
      <p>We accept returns for packed/unused items.</p>
      <p>Write us an email or call us at <a href="tel:+16146867309">(614) 686-7309</a> and one of our customer representatives will be in touch with you within 24-48 hours with a prepaid shipping label. We make sure that the sticker, pins, patches, or any other products are delivered to you in the best condition possible. However, if you receive wrong or damaged merch, send in your return request on the return request page, and we will get back to you with instructions and a prepaid label for your return.</p>
      <p>To be eligible for a return, the items must be packed or unused and in the same condition that you received them. If they are unpacked, repack the item in the original packaging.</p>
      <p>Please make sure that:</p>
      <ul>
        <li>The items were purchased in the last 30 days</li>
        <li>The items are unused</li>
        <li>The product itself or the final product is different than the one you ordered.</li>
      </ul>
      <h4>Please Pay Attention</h4>
      <p>Please note that shipping costs are non-refundable. Depending on your residential area, the time it may take for your return product to reach us may vary. Consider using a trackable shipping service or purchasing shipping insurance as we don’t guarantee that we will receive your returned item.</p>
      <h4>Refunds</h4>
      <p>You are eligible for getting a full refund for your order if you don’t receive the shipment updates in 30 days after you place your order with us. Credit card refunds can take a longer time, probably one to three weeks.</p>
      <p>If you still haven’t received a refund after a few weeks of payment processing, please let us know via email or telephone, and we’ll do everything we can to resolve that for you.</p>
      <h4>Late or Missing Refunds</h4>
      <p>In case you haven’t received your refund amount, please check your bank account before sending in a new request. Contact your credit card company as it might take some time before your refund is officially reflected in your bank account. If you’ve done all of this and you still have not received the amount, please contact us at <a href="mailto:hello@mini-merch.com">hello@mini-merch.com</a> or <a href="tel:+16146867309">(614) 686-7309</a>.</p>
    `,
  },
  "terms-conditions": {
    handle: "terms-conditions",
    title: "Terms and Conditions",
    titleAr: "الشروط والأحكام",
    bodyHtml: `
      <p>The content on this page is a legal agreement between you, the User, and the entity providing Mini Merch. This document governs the use of the online properties and for the use of the services provided. “Legal agreement” indicated that the terms of this agreement are obligatory on the relationship between the user and the company once the user has accepted the terms.</p>
      <h4>User Registration</h4>
      <p>In order to use the Service or any part of the website http://mini-merch.com/, Users must register truthfully and completely by providing the required data in the relevant registration form. The Users are asked to accept the Privacy Policy and the Terms and Conditions in full. Login credentials are confidential to the users.</p>
      <p>Please note that the owner shall not be held responsible under any circumstances in case of disclosure, loss, theft, or unauthorized use by third parties, for whatever reason, of the User's access credential.</p>
      <p>By submitting, posting, or displaying content on or through Mini Merch, the User grants a license to the Owner deprived of territorial limits, non-exclusive, royalty-free, and with the right to sublicense, to use, copy, reproduce, process, adapt, modify, publish, transmit, display, and distribute such content in any media or via distribution methods currently available or developed later.</p>
      <h4>Terms and conditions of sale</h4>
      <h4>Purchase</h4>
      <h4>Paid services</h4>
      <p>Mini Merch provides for additional services or subscriptions available upon payment of a fee. The fees, duration, and conditions for the accounts and paid services are mentioned in the relevant section of Mini Merch.</p>
      <h4>Methods of payment</h4>
      <p>Mini Merch uses third-party tools for its payment processing and is not in touch with any of the provided payment information, like a credit card, in any way.</p>
      <h4>Refunds</h4>
      <p>Mini Merch accepts requests for cancellation and refund by the Users only for damaged goods provided and within 30 days after receipt of the merchandise. The fees paid are non-refundable if the service has already been provided at the time of payment, or the user has not disabled automatic renewals before the expiration date.</p>
      <h4>Delivery</h4>
      <p>Deliveries are made during normal business days and hours at the address indicated by the User while placing their orders, and in the manner specified in the order summary. In case the User is unable to collect the products by the deadline, the package will be returned to the owner and the price will be refunded. Mini Merch is not responsible for errors in delivery due to inaccuracies or incompleteness in the completion of the purchase order by the User.</p>
      <h4>Contacts</h4>
      <p>All communications relating to Mini Merch must be sent using the contacts stated in this document.</p>
      <p><strong>Email Id –</strong> <a href="mailto:hello@mini-merch.com">hello@mini-merch.com</a></p>
      <p><strong>Contact Number –</strong> <a href="tel:+16146867309">(614) 686-7309</a></p>
      <p><strong>Address –</strong> PO Box 269, New Albany, OH 43054</p>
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
