// Legal pages: Privacy Policy, Terms & Conditions and Disclaimer.
//
// DRAFT TEMPLATES — not legal advice and not a statement of verified legal compliance. Every
// statement about data handling below was checked against the code on 6 December 2026:
//   - Contact form (components/contact/inquiry-form.tsx) → Web3Forms, which emails the inbox in
//     siteConfig.email; a parallel POST to /api/inquiry, a stub that stores nothing.
//   - No analytics, advertising, tracking pixels or cookies set by the site (root layout loads no
//     third-party scripts; Manrope is self-hosted by next/font).
//   - sessionStorage key "nx-insights-prompt:<slug>" remembers the blog suggestion-box state only.
//   - Blog share buttons are plain links (LinkedIn, X, Facebook, WhatsApp) with no embedded scripts.
//   - The newsletter form is disabled and collects nothing.
// Update this file whenever any of that changes (analytics, AdSense, a database, a newsletter…).
//
// Inline markup: [text](href) link, **bold**, and [[…]] for a placeholder that needs owner
// confirmation or legal review. Placeholders render highlighted so they cannot be missed.

import { siteConfig } from "./site-config";

export type LegalBlock =
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "note"; text: string };

export type LegalSection = { id: string; heading: string; blocks: LegalBlock[] };

export type LegalDoc = {
  slug: "privacy" | "terms" | "disclaimer";
  title: string;
  seoTitle: string;
  description: string;
  summary: string;
  sections: LegalSection[];
};

/**
 * While true, the pages show a "draft" banner, are served with noindex and are left out of the
 * sitemap. Set to false only after the owner/legal reviewer has resolved every [[placeholder]].
 */
export const LEGAL_DRAFT = true;

/** Shown as the effective date. Replace with the real date when the policies are approved. */
export const LEGAL_EFFECTIVE_DATE = "[[Effective date — set when approved]]";
/** ISO date the draft text was last revised. */
export const LEGAL_LAST_UPDATED = "2026-12-06";

const SITE = siteConfig.website.replace(/^https?:\/\//, "");
const ENTITY = "[[Legal entity name and type, e.g. sole proprietorship or private limited company]]";
const REG = "[[Registration number, if any — delete this if not registered]]";
const ADDRESS = "[[Full postal address for legal notices — the site currently states only “Lahore, Pakistan”]]";
const HOST = "[[Hosting provider, e.g. Vercel — confirm and name it]]";

const contactSection = (intro: string): LegalSection => ({
  id: "contact",
  heading: "Contact us",
  blocks: [
    { type: "p", text: intro },
    {
      type: "ul",
      items: [
        `**Email:** [${siteConfig.email}](mailto:${siteConfig.email})`,
        `**Phone:** ${siteConfig.phones[0].label}`,
        `**Location:** ${siteConfig.address.line}`,
        `**Postal address for notices:** ${ADDRESS}`,
      ],
    },
  ],
});

// ---------------------------------------------------------------------------------------------
// Privacy Policy

const privacy: LegalDoc = {
  slug: "privacy",
  title: "Privacy Policy",
  seoTitle: "Privacy Policy | NovaroX Digital",
  description:
    "How NovaroX Digital handles personal information on its website: contact form enquiries, browser storage, third-party services and your choices.",
  summary:
    "This policy explains what personal information NovaroX Digital receives through this website, how it is used and shared, and the choices you have.",
  sections: [
    {
      id: "who-we-are",
      heading: "Who we are",
      blocks: [
        {
          type: "p",
          text: `This website, ${SITE} (the “website”), is operated by NovaroX Digital (“NovaroX”, “we”, “us”, “our”), a digital agency based in Lahore, Pakistan. Legal entity: ${ENTITY}. Registration: ${REG}.`,
        },
        {
          type: "p",
          text: "This policy covers personal information we receive through the website and through enquiries that start here. Work we carry out for clients is governed by the agreement for that project. [[Confirm whether client agreements include their own data-protection terms.]]",
        },
      ],
    },
    {
      id: "information-we-collect",
      heading: "Information we collect",
      blocks: [
        { type: "p", text: "**Information you give us.** When you send an enquiry through our contact form, we receive:" },
        {
          type: "ul",
          items: [
            "your name and email address;",
            "your phone number and country;",
            "your company name, if you choose to provide it;",
            "the services you are interested in;",
            "a budget range and timeline, if you choose to give them; and",
            "the message you write.",
          ],
        },
        {
          type: "p",
          text: "When you request a 15-minute call on our [Book a call](/book-a-call) page, we receive your name, email address, country, time zone, preferred days and times, and anything you tell us you would like to discuss. This request is sent and handled in the same way as the contact form.",
        },
        {
          type: "p",
          text: "If you contact us directly by email, phone or messaging app, we receive whatever you choose to share, along with your contact details.",
        },
        {
          type: "p",
          text: `**Technical information.** We do not use analytics, advertising or tracking tools on this website. Like most websites, the servers that deliver it may record basic technical information, such as IP address, browser type, the page requested and the time of the request, for security and operation. The website is hosted by ${HOST}. [[Confirm what the hosting provider logs and how long it keeps those logs.]]`,
        },
        {
          type: "p",
          text: "We do not knowingly collect sensitive information, such as health or financial details, through the website. Please don’t include it in your message.",
        },
      ],
    },
    {
      id: "how-we-use-information",
      heading: "How we use your information",
      blocks: [
        { type: "p", text: "We use the information you send us to:" },
        {
          type: "ul",
          items: [
            "reply to your enquiry and discuss your project;",
            "prepare a proposal or quotation you have asked for;",
            "keep a record of our correspondence with you; and",
            "keep the website and contact form secure, including filtering spam.",
          ],
        },
        {
          type: "p",
          text: "We do not sell your personal information. We do not use it for automated decision-making. We do not add you to a marketing mailing list because you sent an enquiry. Our newsletter is not active yet and collects no information.",
        },
        {
          type: "note",
          text: "[[Legal review: confirm which data-protection laws apply to NovaroX and to visitors from other countries (for example, Pakistani law and, for visitors in the EU or UK, the GDPR), and state the legal basis for each use listed above if those laws require it.]]",
        },
      ],
    },
    {
      id: "contact-form",
      heading: "How contact form submissions are handled",
      blocks: [
        {
          type: "p",
          text: "When you submit the contact form or a call request, the details are sent to [Web3Forms](https://web3forms.com), a third-party form service. Web3Forms forwards them to our business email inbox. Web3Forms processes the submission under its own terms and privacy policy.",
        },
        {
          type: "p",
          text: "The form also sends a copy to our website’s own server. At present this copy is not saved: it is not written to any database. [[If submissions are later stored, e.g. in a database or CRM, update this section to say where, who can access them and for how long.]]",
        },
        {
          type: "p",
          text: "Our business inbox is a Google (Gmail) account, so emails, including form submissions, are stored by Google under its terms. [[Confirm the email provider if this changes.]]",
        },
      ],
    },
    {
      id: "cookies",
      heading: "Cookies and browser storage",
      blocks: [
        { type: "p", text: "This website does not set cookies for analytics, advertising or tracking." },
        {
          type: "p",
          text: "On blog articles, we use your browser’s session storage. It remembers whether you have already seen, closed or clicked the short service suggestion box, so it isn’t shown to you again. This information:",
        },
        {
          type: "ul",
          items: [
            "stays in your browser;",
            "is not sent to us;",
            "contains no personal details; and",
            "is cleared when you close the tab.",
          ],
        },
        {
          type: "p",
          text: "Our fonts and images are served from our own website. Simply browsing the site therefore does not load content from third-party font or image services.",
        },
        {
          type: "note",
          text: "[[Before adding analytics (e.g. Google Analytics), advertising (e.g. Google AdSense), embedded videos, maps or chat widgets, update this section. Add a cookie-consent mechanism where the law requires one.]]",
        },
      ],
    },
    {
      id: "sharing",
      heading: "Who we share information with",
      blocks: [
        { type: "p", text: "We share personal information only as needed to run the website and respond to you:" },
        {
          type: "ul",
          items: [
            "**Web3Forms:** delivers contact form submissions to our inbox.",
            "**Our email provider (Google):** stores the emails we send and receive.",
            `**Our hosting provider:** ${HOST}, which delivers the website.`,
            "**Professional advisers or authorities:** where we are legally required to share information, or where it is needed to protect our rights.",
          ],
        },
        {
          type: "p",
          text: "**Share buttons and links.** Blog articles have share buttons for LinkedIn, X, Facebook and WhatsApp. These are ordinary links: nothing is sent to those services unless you click one. If you do, you go to their site, and their privacy policy applies. The same is true of any other external link on this website.",
        },
      ],
    },
    {
      id: "international-transfers",
      heading: "International transfers",
      blocks: [
        {
          type: "p",
          text: "The service providers listed above may store or process information in countries other than Pakistan or your own country. [[Legal review: confirm where each provider processes data and whether any transfer safeguards are required.]]",
        },
      ],
    },
    {
      id: "retention",
      heading: "How long we keep information",
      blocks: [
        {
          type: "p",
          text: "We keep enquiry emails for as long as we need them to respond to you and to keep a record of our dealings with you. Our standard retention period is [[retention period — e.g. 24 months after our last contact, unless you become a client]]. Information about clients is kept for as long as the project agreement and legal record-keeping obligations require. [[Confirm.]]",
        },
      ],
    },
    {
      id: "security",
      heading: "Security",
      blocks: [
        {
          type: "p",
          text: "The website is served over an encrypted (HTTPS) connection. We limit access to enquiry emails to people who need them to respond. No method of transmission or storage is completely secure, so we cannot guarantee absolute security. [[Confirm who at NovaroX has access to the inbox.]]",
        },
      ],
    },
    {
      id: "your-rights",
      heading: "Your choices and rights",
      blocks: [
        {
          type: "p",
          text: "You can ask us to tell you what personal information we hold about you, or to correct it or delete it. You can also tell us at any time that you do not want to hear from us again. Email us using the details below. We may need to confirm your identity before acting on a request.",
        },
        {
          type: "note",
          text: "[[Legal review: confirm which rights apply under the relevant laws, and the time limit for responding to requests (e.g. one month). Also confirm whether visitors must be told how to complain to a regulator.]]",
        },
      ],
    },
    {
      id: "children",
      heading: "Children",
      blocks: [
        {
          type: "p",
          text: "This website is intended for businesses and adults. It is not directed at children under [[minimum age — e.g. 16]]. We do not knowingly collect their personal information. If you believe a child has sent us personal information, please contact us and we will delete it.",
        },
      ],
    },
    {
      id: "changes",
      heading: "Changes to this policy",
      blocks: [
        {
          type: "p",
          text: "We will update this policy when our practices change, for example if we add analytics or launch the newsletter. The date at the top of this page shows when it last changed.",
        },
      ],
    },
    contactSection(
      "For privacy questions or requests, contact us using the details below. [[Optional: add a dedicated privacy contact email.]]",
    ),
  ],
};

// ---------------------------------------------------------------------------------------------
// Terms & Conditions

const terms: LegalDoc = {
  slug: "terms",
  title: "Terms & Conditions",
  seoTitle: "Terms & Conditions | NovaroX Digital",
  description:
    "The terms that apply when you use the NovaroX Digital website, including permitted use, intellectual property, third-party links and limitations.",
  summary:
    "These terms apply to your use of the NovaroX Digital website. Please read them before using the site. If you do not agree with them, please do not use it.",
  sections: [
    {
      id: "about",
      heading: "About these terms",
      blocks: [
        {
          type: "p",
          text: `These terms govern your use of ${SITE} (the “website”). The website is operated by NovaroX Digital (“NovaroX”, “we”, “us”), Lahore, Pakistan. Legal entity: ${ENTITY}. Registration: ${REG}.`,
        },
        {
          type: "p",
          text: "By using the website, you agree to these terms, our [Privacy Policy](/privacy) and our [Disclaimer](/disclaimer).",
        },
      ],
    },
    {
      id: "using-the-website",
      heading: "Using the website",
      blocks: [
        {
          type: "p",
          text: "You may use the website to learn about NovaroX and our services, read our articles and contact us. When using it, you agree not to:",
        },
        {
          type: "ul",
          items: [
            "use it for any unlawful, fraudulent or harmful purpose;",
            "try to gain unauthorised access to the website, its servers or connected systems;",
            "introduce viruses, malware or other harmful code;",
            "disrupt or overload the website, including through automated requests;",
            "submit false, misleading or spam enquiries, or impersonate another person or organisation; or",
            "copy or reuse the website’s content in breach of the “Intellectual property” section below.",
          ],
        },
      ],
    },
    {
      id: "services-and-enquiries",
      heading: "Our services and enquiries",
      blocks: [
        {
          type: "p",
          text: "Descriptions of our services on the website are general information. They are not an offer that you can accept. Sending an enquiry does not create a contract or oblige either of us to work together.",
        },
        {
          type: "p",
          text: "Every project is agreed separately in writing. The scope, deliverables, fees, timelines and responsibilities are set out in a proposal or agreement. If that agreement conflicts with these terms, the agreement takes priority for that project. [[Confirm that NovaroX uses written proposals/agreements for client work.]]",
        },
        {
          type: "p",
          text: "Please don’t send confidential information through the contact form. If a project needs it, we can agree how to share it securely, including signing a confidentiality agreement if appropriate.",
        },
      ],
    },
    {
      id: "intellectual-property",
      heading: "Intellectual property",
      blocks: [
        {
          type: "p",
          text: "NovaroX owns or has licensed the content of this website, including:",
        },
        {
          type: "ul",
          items: ["text and articles;", "the NovaroX name and logo;", "graphics; and", "the site’s design and code."],
        },
        {
          type: "p",
          text: "Photographs from third-party sources are used under their own licences. Where a licence requires it, the photographer is credited. Other names and trademarks mentioned on the website belong to their owners. Mentioning them does not imply any affiliation or endorsement.",
        },
        {
          type: "p",
          text: "You may view the website, print or save pages for your own reference, and share links to our pages. You may not copy, republish, sell or commercially use our content without our written permission. Short quotations with a link to the source are allowed.",
        },
      ],
    },
    {
      id: "your-submissions",
      heading: "Information you send us",
      blocks: [
        {
          type: "p",
          text: "When you contact us, you confirm that the information you provide is accurate and that you have the right to share it. We handle personal information as described in our [Privacy Policy](/privacy).",
        },
      ],
    },
    {
      id: "third-party-links",
      heading: "Third-party links and services",
      blocks: [
        {
          type: "p",
          text: "The website links to sites and services we do not control. These include the sources cited in our articles, social media share links and the form service that delivers our enquiries. We are not responsible for their content, availability or privacy practices. Your use of them is governed by their own terms.",
        },
      ],
    },
    {
      id: "availability",
      heading: "Availability and changes",
      blocks: [
        {
          type: "p",
          text: "We may update, change, suspend or withdraw any part of the website at any time without notice. We do not guarantee that it will always be available, uninterrupted or free of errors.",
        },
      ],
    },
    {
      id: "no-warranties",
      heading: "No warranties",
      blocks: [
        {
          type: "p",
          text: "The website and its content are provided “as is” and “as available”, for general information. To the extent permitted by law, we make no warranties about how accurate, complete or suitable the content is for any purpose. Our [Disclaimer](/disclaimer) explains how our articles and other content should be read.",
        },
      ],
    },
    {
      id: "limitation-of-liability",
      heading: "Limitation of liability",
      blocks: [
        {
          type: "p",
          text: "To the extent permitted by law, NovaroX is not liable for any loss or damage arising from your use of the website, or from relying on its content. This includes indirect or consequential loss, loss of profit, revenue, data or business opportunity. Our liability for work we do for clients is governed by the agreement for that work.",
        },
        {
          type: "p",
          text: "Nothing in these terms limits or excludes any liability that cannot be limited or excluded by law.",
        },
        {
          type: "note",
          text: "[[Legal review: confirm that this limitation is enforceable under the governing law, and whether to add a liability cap or an indemnity clause.]]",
        },
      ],
    },
    {
      id: "governing-law",
      heading: "Governing law",
      blocks: [
        {
          type: "p",
          text: "These terms are governed by the laws of [[governing law — assumed Pakistan; legal review required]]. Disputes are subject to the jurisdiction of the courts of [[courts/venue — e.g. Lahore; legal review required]].",
        },
      ],
    },
    {
      id: "changes",
      heading: "Changes to these terms",
      blocks: [
        {
          type: "p",
          text: "We may update these terms from time to time. The date at the top of this page shows when they last changed. If you continue to use the website after a change, you accept the updated terms.",
        },
      ],
    },
    contactSection("Questions about these terms? Contact us using the details below."),
  ],
};

// ---------------------------------------------------------------------------------------------
// Disclaimer

const disclaimer: LegalDoc = {
  slug: "disclaimer",
  title: "Disclaimer",
  seoTitle: "Disclaimer | NovaroX Digital",
  description:
    "NovaroX Digital's website and NovaroX Insights articles are general information, not legal, tax or financial advice, and make no guarantee of results.",
  summary:
    "This disclaimer explains how to read the information on the NovaroX Digital website, including the articles published on NovaroX Insights, our blog.",
  sections: [
    {
      id: "general-information",
      heading: "General information only",
      blocks: [
        {
          type: "p",
          text: "The content on this website is published for general information. This includes our service pages and our [NovaroX Insights](/blogs) articles. It is not tailored to your business or circumstances. Please don’t rely on it as the only basis for a decision.",
        },
      ],
    },
    {
      id: "not-professional-advice",
      heading: "Not professional advice",
      blocks: [
        {
          type: "p",
          text: "Some articles touch on business registration, tax, payments, regulation or data protection. They summarise publicly available information to help you understand a topic. They are **not** any of the following kinds of advice:",
        },
        {
          type: "ul",
          items: ["legal;", "tax;", "accounting;", "financial;", "investment; or", "regulatory."],
        },
        {
          type: "p",
          text: "Before acting on these matters, please consult a qualified professional or the relevant authority. Reading our content does not create a client or advisory relationship with NovaroX.",
        },
      ],
    },
    {
      id: "accuracy",
      heading: "Accuracy and timeliness",
      blocks: [
        {
          type: "p",
          text: "Each article lists its sources and the date they were checked. Laws, prices, platform features and third-party policies change often. Information that was correct when published may therefore become out of date.",
        },
        {
          type: "p",
          text: "We try to keep content accurate but do not guarantee that it is complete, current or error-free. Always confirm important details with the original source. If you spot an error, please tell us and we will review it.",
        },
      ],
    },
    {
      id: "ai-assisted-content",
      heading: "How our articles are prepared",
      blocks: [
        {
          type: "p",
          text: "NovaroX Insights articles are drafted with AI assistance from the sources listed in each article. Their facts are checked against those sources on the dates shown. Each article states this at the end.",
        },
        {
          type: "note",
          text: "[[Owner to confirm: describe any human editorial review before publication, and keep this description in line with your actual process.]]",
        },
      ],
    },
    {
      id: "no-guarantees",
      heading: "No guarantee of results",
      blocks: [
        {
          type: "p",
          text: "The results of marketing, search engine optimisation, advertising, websites, e-commerce, design and AI projects depend on many factors outside our control, including:",
        },
        {
          type: "ul",
          items: [
            "your market and competition;",
            "your budget;",
            "your products and pricing;",
            "how your customers behave; and",
            "decisions made by platforms such as search engines and social networks.",
          ],
        },
        {
          type: "p",
          text: "Examples, illustrations and process descriptions on this website show how we work. They are not promises of any particular ranking, traffic, sales, revenue or other outcome. Any commitments we make are set out in a written agreement for a specific project.",
        },
      ],
    },
    {
      id: "external-links",
      heading: "External links and third-party products",
      blocks: [
        {
          type: "p",
          text: "Our content links to external websites and mentions third-party products, platforms and services. We include them for reference. A link or mention does not mean we endorse them, and we are not responsible for their content or practices. Product and company names are trademarks of their respective owners.",
        },
        {
          type: "p",
          text: "Our articles do not contain paid, sponsored or affiliate links. [[Owner to confirm. Update this statement if sponsored content or affiliate links are ever added.]]",
        },
      ],
    },
    {
      id: "liability",
      heading: "Use at your own risk",
      blocks: [
        {
          type: "p",
          text: "You use the information on this website at your own risk. To the extent permitted by law, NovaroX is not liable for any loss arising from reliance on it. See our [Terms & Conditions](/terms) for details.",
        },
      ],
    },
    contactSection("Questions about this disclaimer, or spotted something that needs correcting? Contact us using the details below."),
  ],
};

export const LEGAL_DOCS: Record<LegalDoc["slug"], LegalDoc> = { privacy, terms, disclaimer };

export const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/disclaimer", label: "Disclaimer" },
] as const;
