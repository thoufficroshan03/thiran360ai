import {
  branches,
  brandPillars,
  CONTACT_EMAIL,
  partners,
  productCategories,
  services,
  SOCIAL_LINKS,
} from "./siteData.js";

/**
 * Single-source-of-truth RAG knowledge base built directly from siteData.js.
 * Every chunk carries concise factual text, keywords (English + Tanglish), and
 * optional navigation/external links so answers include grounded citations.
 */
export function buildKnowledgeBase() {
  const chunks = [];
  const mainBranch = branches.find((b) => b.isMain) || branches[0];
  const insta = SOCIAL_LINKS.find((s) => s.id === "instagram");
  const linkedin = SOCIAL_LINKS.find((s) => s.id === "linkedin");

  // 1. Company overview & stats
  chunks.push({
    id: "company-overview",
    title: "About Thiran360AI",
    category: "Company",
    text: "Thiran360AI is an AI-powered software development and digital transformation company building web applications, scalable SaaS apps, custom AI & RAG automation, UI/UX design, Android/iOS mobile apps, and IoT solutions. Track record: 50+ projects completed, 3+ global cloud tie-ups, 25+ team members, and 5+ years of experience.",
    keywords: [
      "thiran",
      "thiran360ai",
      "company",
      "about",
      "who",
      "overview",
      "what",
      "do",
      "experience",
      "projects",
      "team",
      "stats",
      "years",
      "pathi",
      "sollu",
      "enna",
      "pannuvanga",
    ],
    href: "#about",
    actionLabel: "About Thiran360AI",
  });

  // 2. Brand pillars
  brandPillars.forEach((p) => {
    chunks.push({
      id: `pillar-${p.title.toLowerCase()}`,
      title: `Brand Pillar: ${p.title} (${p.subtitle})`,
      category: "About",
      text: `${p.title} stands for "${p.subtitle}". ${p.desc}`,
      keywords: [p.title.toLowerCase(), ...p.subtitle.toLowerCase().split(/\W+/), "meaning", "pillar", "vision", "artha", "meaning"],
      href: "#about",
      actionLabel: "See brand pillars",
    });
  });

  // 3. Leadership / CEO
  chunks.push({
    id: "leadership-ceo",
    title: "Leadership & CEO",
    category: "Leadership",
    text: "Maanickavasagar G is the Chief Executive Officer & Founder of Thiran360AI. His vision: “At Thiran, our vision is to empower innovation through intelligence — creating tech that doesn’t just work, but inspires.”",
    keywords: ["ceo", "founder", "maanickavasagar", "leader", "leadership", "owner", "head", "yaaru", "boss", "vision", "quote"],
    href: "#about",
    actionLabel: "Meet Thiran360AI",
  });

  // 4. Cloud Partners
  chunks.push({
    id: "cloud-partners",
    title: "Global Cloud Partners",
    category: "Partners",
    text: `Thiran360AI collaborates with leading cloud providers: ${partners.map((p) => `${p.name} (${p.role})`).join(", ")}.`,
    keywords: ["aws", "azure", "microsoft", "oracle", "cloud", "partner", "partners", "tieup", "infrastructure", "hosting"],
    href: "#about",
    actionLabel: "View partners",
  });

  // 5. Services Overview + individual service chunks
  chunks.push({
    id: "services-overview",
    title: "All Services",
    category: "Services",
    text: `Thiran360AI offers 6 core services: ${services.map((s) => `${s.title} (${s.stack})`).join("; ")}.`,
    keywords: ["service", "services", "offer", "provide", "build", "solutions", "development", "help", "enna", "service"],
    href: "#services",
    actionLabel: "Explore services",
  });

  services.forEach((s) => {
    chunks.push({
      id: `service-${s.id}`,
      title: s.title,
      category: "Services",
      text: `${s.title} (${s.tag}): ${s.desc} Tech stack: ${s.stack}.`,
      keywords: [
        ...s.title.toLowerCase().split(/\W+/),
        ...s.stack.toLowerCase().split(/\W+/),
        ...s.tag.toLowerCase().split(/\W+/),
        ...(s.id === "ai-automation"
          ? ["rag", "llm", "chatbot", "agent", "agents", "automation", "ai", "gpt", "workflow", "bot"]
          : []),
        ...(s.id === "web-dev" ? ["website", "landing", "seo", "frontend", "react", "nextjs", "tailwind"] : []),
        ...(s.id === "web-app" ? ["saas", "portal", "dashboard", "fullstack", "api", "webapp"] : []),
        ...(s.id === "ui-ux" ? ["design", "figma", "prototype", "wireframe", "ui", "ux"] : []),
        ...(s.id === "mobile-app" ? ["android", "ios", "flutter", "react native", "mobile", "app", "phone"] : []),
        ...(s.id === "iot-devops" ? ["iot", "hardware", "gps", "devops", "docker", "cicd", "smart", "sensor"] : []),
      ],
      href: "#services",
      actionLabel: "View Services",
    });
  });

  // 6. Products Overview + individual product chunks
  const allProducts = productCategories.flatMap((c) =>
    c.items.map((item) => ({ ...item, catId: c.id, catLabel: c.label }))
  );

  chunks.push({
    id: "products-overview",
    title: "All 12 Products",
    category: "Products",
    text: `Thiran360AI has 12 products across 4 categories: ${productCategories
      .map((c) => `${c.label} (${c.items.map((i) => i.name).join(", ")})`)
      .join(" | ")}.`,
    keywords: [
      "product",
      "products",
      "all",
      "twelve",
      "12",
      "catalog",
      "list",
      "software",
      "suite",
      "apps",
      "enquire",
      "ethana",
      "list",
    ],
    href: "#products",
    actionLabel: "Browse all products",
  });

  productCategories.forEach((cat) => {
    chunks.push({
      id: `category-${cat.id}`,
      title: `${cat.label} Products`,
      category: "Products",
      text: `Under ${cat.label}, Thiran360AI offers: ${cat.items.map((i) => `${i.name} — ${i.desc}`).join(" ")}`,
      keywords: [...cat.label.toLowerCase().split(/\W+/), "category", "products"],
      href: "#products",
      actionLabel: `See ${cat.label}`,
    });

    cat.items.forEach((item) => {
      chunks.push({
        id: `product-${item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        title: item.name,
        category: cat.label,
        text: `${item.name} (${cat.label}): ${item.desc}`,
        keywords: [
          ...item.name.toLowerCase().split(/\W+/),
          ...cat.label.toLowerCase().split(/\W+/),
          ...item.desc.toLowerCase().split(/\W+/),
          "product",
          "demo",
          "buy",
          "enquire",
        ],
        href: "#products",
        actionLabel: "View in Products",
      });
    });
  });

  // 7. Locations / Branches (Main branch: Bengaluru)
  chunks.push({
    id: "branches-overview",
    title: "Office Locations & Main Branch",
    category: "Locations",
    text: `Thiran360AI operates across ${branches.length} locations: ${branches
      .map((b) => `${b.name} (${b.badge})`)
      .join(", ")}. The main branch is ${mainBranch.name} (${mainBranch.address}). You can click any location card in the Contact section to view it directly on Google Maps.`,
    keywords: [
      "branch",
      "branches",
      "location",
      "locations",
      "office",
      "offices",
      "address",
      "where",
      "enga",
      "iruku",
      "map",
      "maps",
      "google",
      "main",
      "headquarters",
      "hq",
      "city",
      "area",
    ],
    href: "#contact",
    actionLabel: "Open Maps in Contact",
    externalUrl: mainBranch.mapsUrl,
    externalLabel: `Open ${mainBranch.name} Map`,
  });

  branches.forEach((b) => {
    chunks.push({
      id: `branch-${b.id}`,
      title: `${b.name} (${b.badge})`,
      category: "Locations",
      text: `${b.name} is our ${b.badge}, located at ${b.address}. Open it directly in Google Maps from the Contact section.`,
      keywords: [
        b.name.toLowerCase(),
        b.id.toLowerCase(),
        ...b.address.toLowerCase().split(/\W+/),
        "branch",
        "office",
        "location",
        "map",
        "enga",
        ...(b.id === "bengaluru" ? ["bangalore", "banglore", "blr", "main", "hq", "headquarters"] : []),
        ...(b.id === "gobichettipalayam" ? ["gobi", "erode", "tamilnadu"] : []),
        ...(b.id === "gobi-arts" ? ["gasc", "college", "gobi", "arts", "science"] : []),
        ...(b.id === "chennai" ? ["madras", "chn", "tamilnadu"] : []),
      ],
      href: "#contact",
      actionLabel: "View on Contact map",
      externalUrl: b.mapsUrl,
      externalLabel: `Google Maps: ${b.name}`,
    });
  });

  // 8. Contact & Social Links
  chunks.push({
    id: "contact-info",
    title: "Contact & Social Accounts",
    category: "Contact",
    text: `Reach Thiran360AI via email at ${CONTACT_EMAIL} or through the enquiry form in the Contact section. Connect on Instagram (${insta?.handle}) and LinkedIn (${linkedin?.handle}).`,
    keywords: [
      "contact",
      "email",
      "mail",
      "reach",
      "enquiry",
      "inquiry",
      "call",
      "message",
      "instagram",
      "insta",
      "ig",
      "linkedin",
      "social",
      "account",
      "follow",
      "connect",
      "number",
      "thodarpu",
    ],
    href: "#contact",
    actionLabel: "Go to Contact form",
    externalUrl: insta?.href,
    externalLabel: "Open Instagram",
  });

  // 9. Pricing / Quotes / Custom Project FAQ
  chunks.push({
    id: "faq-pricing",
    title: "Pricing, Quotes & Timelines",
    category: "FAQ",
    text: `Project pricing and delivery timelines depend on scope, integrations, and features. For an accurate quote or product demo (such as Capture360, Libro360AI, Property360, or custom AI/RAG systems), submit your requirements in the Contact form or email ${CONTACT_EMAIL}.`,
    keywords: [
      "price",
      "pricing",
      "cost",
      "budget",
      "quote",
      "rate",
      "fee",
      "charges",
      "evlo",
      "velai",
      "how",
      "much",
      "demo",
      "trial",
      "timeline",
      "duration",
      "time",
      "days",
      "weeks",
    ],
    href: "#contact",
    actionLabel: "Request a quote",
  });

  // 10. Careers & Internships FAQ
  chunks.push({
    id: "faq-careers",
    title: "Careers & Internships",
    category: "FAQ",
    text: `Interested in joining Thiran360AI or applying for internships? Send your resume and portfolio directly to ${CONTACT_EMAIL} or connect with the team via LinkedIn.`,
    keywords: ["job", "jobs", "career", "careers", "hiring", "intern", "internship", "vacancy", "apply", "resume", "velai", "join"],
    href: "#contact",
    actionLabel: "Contact team",
    externalUrl: linkedin?.href,
    externalLabel: "Open LinkedIn",
  });

  // Ensure unique IDs & precompute search metadata
  return chunks;
}

export const KNOWLEDGE_BASE = buildKnowledgeBase();

export const STARTER_PROMPTS = [
  "Which products do you offer?",
  "Where is your main branch?",
  "Do you build AI & RAG solutions?",
  "How can I contact Thiran360AI?",
];
