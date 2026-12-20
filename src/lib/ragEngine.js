import { KNOWLEDGE_BASE } from "../data/knowledgeBase.js";
import { branches, CONTACT_EMAIL, SOCIAL_LINKS } from "../data/siteData.js";

const RAG_ENDPOINT = import.meta.env?.VITE_RAG_ENDPOINT;
export const IS_REMOTE_RAG = Boolean(RAG_ENDPOINT);

// Common stop words ignored during TF-IDF scoring
const STOP_WORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "been", "to", "of", "in",
  "on", "at", "for", "with", "about", "by", "from", "as", "into", "that", "this",
  "it", "its", "or", "and", "but", "if", "can", "could", "do", "does", "did",
  "have", "has", "had", "i", "me", "my", "we", "our", "you", "your", "they",
  "their", "what", "which", "who", "whom", "where", "when", "why", "how", "tell",
  "give", "show", "please", "pls", "plz", "la", "le", "ah", "nu", "ku", "um",
]);

// Synonym / Tanglish normalization map so natural queries hit the exact chunks
const SYNONYMS = {
  banglore: "bengaluru",
  bangalore: "bengaluru",
  blr: "bengaluru",
  madras: "chennai",
  gobi: "gobichettipalayam",
  insta: "instagram",
  ig: "instagram",
  lkd: "linkedin",
  mail: "email",
  cost: "price",
  rate: "price",
  evlo: "price",
  enga: "location",
  iruku: "location",
  yaaru: "ceo",
  bot: "chatbot",
  llm: "ai",
  gpt: "ai",
  rag: "rag",
  website: "web",
  webpage: "web",
  app: "mobile",
  apps: "products",
  enquiry: "contact",
  inquire: "contact",
  demo: "pricing",
  quote: "pricing",
  hq: "main",
  headquarters: "main",
  founder: "ceo",
  owner: "ceo",
  hiring: "careers",
  intern: "careers",
  internship: "careers",
  job: "careers",
  jobs: "careers",
};

function normalizeToken(raw) {
  const clean = raw.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!clean) return "";
  return SYNONYMS[clean] || clean;
}

function tokenize(text) {
  return text
    .split(/[^a-zA-Z0-9]+/)
    .map(normalizeToken)
    .filter((t) => t && t.length > 1 && !STOP_WORDS.has(t));
}

// Precompute IDF + normalized token sets once at module load (O(1) per query runtime)
const INDEX = (() => {
  const docCount = KNOWLEDGE_BASE.length;
  const df = new Map();

  const docs = KNOWLEDGE_BASE.map((chunk) => {
    const titleTokens = tokenize(chunk.title);
    const bodyTokens = tokenize(chunk.text);
    const kwTokens = chunk.keywords.map(normalizeToken).filter(Boolean);

    const tf = new Map();
    const addWeight = (t, w) => tf.set(t, (tf.get(t) || 0) + w);

    titleTokens.forEach((t) => addWeight(t, 3.0));
    kwTokens.forEach((t) => addWeight(t, 2.2));
    bodyTokens.forEach((t) => addWeight(t, 1.0));

    const unique = new Set(tf.keys());
    unique.forEach((t) => df.set(t, (df.get(t) || 0) + 1));

    return { chunk, tf, unique, titleLower: chunk.title.toLowerCase() };
  });

  const idf = new Map();
  df.forEach((count, term) => {
    idf.set(term, Math.log((docCount + 1) / (count + 1)) + 1);
  });

  // Precompute vector L2 norm per doc for cosine similarity
  docs.forEach((d) => {
    let sumSq = 0;
    d.tf.forEach((w, term) => {
      const score = w * (idf.get(term) || 1);
      sumSq += score * score;
    });
    d.norm = Math.sqrt(sumSq) || 1;
  });

  return { docs, idf };
})();

/**
 * Retrieve top-K most relevant knowledge-base chunks for a query using
 * TF-IDF cosine similarity + fuzzy prefix boost + phrase boost.
 */
export function retrieveChunks(query, topK = 3) {
  const qLower = query.trim().toLowerCase();
  const qTokens = tokenize(query);
  if (!qTokens.length) return [];

  // Build query TF vector
  const qTf = new Map();
  qTokens.forEach((t) => qTf.set(t, (qTf.get(t) || 0) + 1));

  let qNormSq = 0;
  qTf.forEach((count, t) => {
    const w = count * (INDEX.idf.get(t) || 1.2);
    qNormSq += w * w;
  });
  const qNorm = Math.sqrt(qNormSq) || 1;

  const scored = INDEX.docs.map((doc) => {
    let dot = 0;
    let exactHits = 0;

    qTf.forEach((qCount, qt) => {
      const idfVal = INDEX.idf.get(qt) || 1.1;
      const qWeight = qCount * idfVal;

      if (doc.tf.has(qt)) {
        dot += qWeight * (doc.tf.get(qt) * idfVal);
        exactHits += 1;
      } else if (qt.length >= 4) {
        // Lightweight fuzzy prefix match (handles slight typos / partial words like "capt", "libo", "prope")
        for (const dt of doc.unique) {
          if (dt.length >= 4 && (dt.startsWith(qt) || qt.startsWith(dt))) {
            dot += qWeight * (doc.tf.get(dt) * idfVal) * 0.55;
            exactHits += 0.5;
            break;
          }
        }
      }
    });

    let cosine = dot / (qNorm * doc.norm);

    // Strong boost if user directly names a distinctive chunk title word (e.g. "Capture360", "Chennai", "Libro360AI")
    const firstWord = doc.titleLower.split(/\s+/)[0];
    if (
      firstWord &&
      firstWord.length >= 4 &&
      !STOP_WORDS.has(firstWord) &&
      !["all", "about", "office", "global", "brand", "contact", "leadership", "pricing"].includes(firstWord) &&
      qLower.includes(firstWord)
    ) {
      cosine += 0.35;
    }

    // Boost overview chunks for broad listing questions ("which products", "what services", "all branches")
    const isBroadQuery = /\b(all|list|offer|provide|which|what|ethana|show|twelve|12|6|six)\b/i.test(qLower);
    if (isBroadQuery && doc.chunk.id.endsWith("-overview")) {
      const topicMatch =
        (doc.chunk.id === "products-overview" && /\b(product|products|app|apps|software|suite|twelve|12)\b/i.test(qLower)) ||
        (doc.chunk.id === "services-overview" && /\b(service|services|offer|provide|build|develop)\b/i.test(qLower)) ||
        (doc.chunk.id === "branches-overview" && /\b(branch|branches|location|locations|office|offices|city|area)\b/i.test(qLower));
      if (topicMatch) cosine += 0.38;
    }

    // Coverage bonus
    const coverage = exactHits / qTokens.length;
    const rawScore = cosine * 0.78 + coverage * 0.22;

    return { ...doc.chunk, rawScore };
  });

  const hits = scored
    .filter((item) => item.rawScore > 0.16)
    .sort((a, b) => b.rawScore - a.rawScore)
    .slice(0, topK);

  if (!hits.length) return [];

  // Normalize top hit into an intuitive relevance % (capped 98%) and drop weak noise
  const maxRaw = Math.max(...hits.map((h) => h.rawScore), 0.55);
  return hits
    .map((h) => ({
      ...h,
      score: Math.min(98, Math.max(32, Math.round((h.rawScore / maxRaw) * 94))),
    }))
    .filter((h, i) => i === 0 || h.score >= 45);
}

function isGreeting(q) {
  return /^(hi|hello|hey|vanakkam|hai|good\s*(morning|afternoon|evening)|yo)\b/i.test(q.trim());
}

function isThankYou(q) {
  return /^(thanks|thank you|thx|nandri|ok|okay|great|awesome|super|nice)\b/i.test(q.trim());
}

/**
 * Local grounded answer synthesis strictly from retrieved chunks (zero hallucination).
 */
function synthesizeLocalAnswer(query, retrieved) {
  const q = query.trim().toLowerCase();

  if (isGreeting(q)) {
    return {
      text: `Hi! Welcome to **Thiran360AI** 👋\nI'm your RAG-powered assistant. Ask me anything about our **6 services**, **12 products**, **office locations & Google Maps**, **CEO & team**, or **contact details**.`,
      sources: [],
      actions: [
        { label: "Explore Products", href: "#products" },
        { label: "View Services", href: "#services" },
      ],
      mode: "local",
    };
  }

  if (isThankYou(q)) {
    return {
      text: `Happy to help! If you'd like to discuss a project or request a demo, reach out at **${CONTACT_EMAIL}** or use the Contact form below.`,
      sources: [],
      actions: [{ label: "Go to Contact", href: "#contact" }],
      mode: "local",
    };
  }

  if (!retrieved.length) {
    return {
      text: `I couldn't find an exact match for that in Thiran360AI's knowledge base. I can answer questions about:\n• **Services** (Web, SaaS, AI/RAG, UI/UX, Mobile, IoT)\n• **Products** (Capture360, Libro360AI, Property360, Ecom360 & more)\n• **Branches** (Bengaluru Main Branch, Chennai, Gobichettipalayam, Gobi Arts & Science)\n• **Contact, Maps & Socials** (Email, Instagram, LinkedIn)`,
      sources: [],
      actions: [{ label: "Ask via Contact Form", href: "#contact" }],
      mode: "local",
    };
  }

  const top = retrieved[0];
  const secondary = retrieved.slice(1).filter((r) => r.score >= 52);

  // Format crisp grounded response combining top hit + relevant follow-up detail
  let text = `**${top.title}**\n${top.text}`;

  // If user asked about locations / social directly, enrich with direct facts from siteData
  if (top.category === "Locations" && !secondary.some((s) => s.category === "Locations")) {
    const main = branches.find((b) => b.isMain);
    if (main && !top.id.includes("branch-")) {
      text += `\n\n• **Main Branch:** ${main.name}\n• Click any branch card in Contact to view its live Google Map.`;
    }
  } else if (top.id === "contact-info") {
    const insta = SOCIAL_LINKS.find((s) => s.id === "instagram");
    const linkedin = SOCIAL_LINKS.find((s) => s.id === "linkedin");
    text += `\n\n• **Email:** ${CONTACT_EMAIL}`;
    if (insta) text += `\n• **Instagram:** ${insta.handle}`;
    if (linkedin) text += `\n• **LinkedIn:** ${linkedin.handle}`;
  } else if (secondary.length) {
    const extras = secondary.map((s) => `• **${s.title}:** ${s.text.slice(0, 155)}${s.text.length > 155 ? "…" : ""}`);
    text += `\n\n**Related info:**\n${extras.join("\n")}`;
  }

  // Deduplicated quick actions grounded in retrieved chunks
  const actions = [];
  const seenHref = new Set();
  for (const r of retrieved) {
    if (r.href && r.actionLabel && !seenHref.has(r.href)) {
      seenHref.add(r.href);
      actions.push({ label: r.actionLabel, href: r.href });
    }
    if (r.externalUrl && r.externalLabel && !seenHref.has(r.externalUrl)) {
      seenHref.add(r.externalUrl);
      actions.push({ label: r.externalLabel, externalUrl: r.externalUrl });
    }
    if (actions.length >= 3) break;
  }

  return {
    text,
    sources: retrieved.map((r) => ({ id: r.id, title: r.title, score: r.score, href: r.href })),
    actions,
    mode: "local",
  };
}

/**
 * Main RAG pipeline:
 * 1) Retrieve top-K grounded chunks from the knowledge base.
 * 2) If VITE_RAG_ENDPOINT is set, send { query, history, context } to the remote LLM/RAG API.
 * 3) Otherwise (or on remote fallback), synthesize a clean grounded answer locally.
 */
export async function askRagChatbot(query, history = []) {
  const retrieved = retrieveChunks(query, 3);

  // Use recent conversation topic for short follow-up queries ("where?", "cost?", "tell me more")
  let finalRetrieved = retrieved;
  if (retrieved.length === 0 && history.length >= 2) {
    const lastUser = [...history].reverse().find((m) => m.role === "user");
    if (lastUser?.text) {
      finalRetrieved = retrieveChunks(`${lastUser.text} ${query}`, 3);
    }
  }

  if (RAG_ENDPOINT) {
    try {
      const res = await fetch(RAG_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          query,
          history: history.slice(-6).map((m) => ({ role: m.role, content: m.text })),
          context: finalRetrieved.map((c) => ({
            id: c.id,
            title: c.title,
            category: c.category,
            text: c.text,
            score: c.score,
          })),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const answer = data.answer || data.reply || data.text;
        if (answer) {
          return {
            text: answer,
            sources: finalRetrieved.map((r) => ({ id: r.id, title: r.title, score: r.score, href: r.href })),
            actions: data.actions || [],
            mode: "remote",
          };
        }
      }
    } catch {
      // Gracefully fall back to local grounded RAG if the remote endpoint is unreachable
    }
  }

  return synthesizeLocalAnswer(query, finalRetrieved);
}
