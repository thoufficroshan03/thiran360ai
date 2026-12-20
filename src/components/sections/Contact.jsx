import { useState } from "react";
import {
  Mail,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Instagram,
  Linkedin,
} from "lucide-react";
import { useGsap } from "../../hooks/useGsap";
import { revealHeadings } from "../../lib/animations";
import { branches, CONTACT_EMAIL, SOCIAL_LINKS } from "../../data/siteData";
import SplitWords from "../ui/SplitWords";

const ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT;
const field =
  "w-full rounded-xl border border-ink/10 bg-white/85 px-4 py-3 text-sm outline-none transition focus:border-accent";

const SOCIAL_ICONS = {
  instagram: Instagram,
  linkedin: Linkedin,
};

export default function Contact() {
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  // Default selected branch: Bengaluru (Main Branch)
  const mainBranch = branches.find((b) => b.isMain) || branches[0];
  const [selectedId, setSelectedId] = useState(mainBranch.id);
  const activeBranch = branches.find((b) => b.id === selectedId) || mainBranch;

  const scope = useGsap((_, el) => revealHeadings(el), []);

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (data.website) return; // honeypot: bots fill this hidden field

    setStatus("sending");
    try {
      if (ENDPOINT) {
        const res = await fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            name: data.name,
            email: data.email,
            service: data.service,
            message: data.message,
          }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } else {
        const subject = encodeURIComponent(`[${data.service}] Enquiry from ${data.name}`);
        const body = encodeURIComponent(`${data.message}\n\n${data.name} <${data.email}>`);
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
      }
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="contact" data-scene ref={scope} className="mx-auto max-w-7xl px-6 pb-24 pt-12">
      <div className="grid gap-12 lg:grid-cols-2">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">Get in touch</p>
          <h2 data-words className="mt-3 font-display text-5xl sm:text-7xl">
            <SplitWords text="Have a project in mind?" accent="Let’s build it." />
          </h2>

          {/* Direct Email & Social Accounts */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-accent transition hover:bg-white"
            >
              <Mail size={16} /> {CONTACT_EMAIL}
            </a>

            {SOCIAL_LINKS.map((s) => {
              const Icon = SOCIAL_ICONS[s.id];
              return (
                <a
                  key={s.id}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit Thiran360AI on ${s.name}`}
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent"
                >
                  <Icon size={16} /> {s.name}
                </a>
              );
            })}
          </div>

          {/* Clickable Branch Selector */}
          <p className="mt-9 text-xs font-semibold uppercase tracking-widest text-ink/55">
            Select a location to view on Google Maps
          </p>
          <div
            role="tablist"
            aria-label="Office locations"
            className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            {branches.map((b) => {
              const isSelected = b.id === activeBranch.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(b.id)}
                  className={`flex cursor-pointer items-center justify-between gap-2.5 rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? "border-accent bg-accent text-white shadow-lg"
                      : "glass border-ink/10 text-ink/80 hover:border-accent/50 hover:bg-white"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <MapPin
                      size={17}
                      className={`shrink-0 ${isSelected ? "text-white" : "text-accent"}`}
                    />
                    <span className="truncate text-sm font-semibold">{b.name}</span>
                  </span>
                  {b.isMain && (
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                        isSelected ? "bg-white/25 text-white" : "bg-accent/15 text-accent"
                      }`}
                    >
                      Main
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={onSubmit} className="glass space-y-5 rounded-3xl p-6 sm:p-8">
          <label className="block">
            <span className="sr-only">Your name</span>
            <input required name="name" type="text" autoComplete="name" placeholder="Your name" className={field} />
          </label>
          <label className="block">
            <span className="sr-only">Email address</span>
            <input required name="email" type="email" autoComplete="email" placeholder="Email address" className={field} />
          </label>
          <label className="block">
            <span className="sr-only">Service</span>
            <select name="service" defaultValue="Web Development" className={`${field} bg-white`}>
              <option>Web Development</option>
              <option>Web App Development</option>
              <option>AI &amp; Automation</option>
              <option>UI/UX Design</option>
              <option>Android &amp; iOS Development</option>
              <option>IoT Solutions</option>
            </select>
          </label>
          <label className="block">
            <span className="sr-only">Project details</span>
            <textarea required name="message" rows="4" placeholder="Tell us about your project" className={field} />
          </label>
          <input name="website" tabIndex="-1" autoComplete="off" aria-hidden="true" className="hidden" />

          <button
            type="submit"
            disabled={status === "sending"}
            className="w-full rounded-full bg-ink py-3.5 text-sm font-semibold text-white transition hover:bg-accent disabled:opacity-60"
          >
            {status === "sending" ? "Sending…" : "Send message"}
          </button>

          <div aria-live="polite" className="min-h-5 text-center text-sm">
            {status === "sent" && (
              <span className="inline-flex items-center gap-2 text-accent">
                <CheckCircle2 size={16} /> Message sent. We’ll get back to you soon.
              </span>
            )}
            {status === "error" && (
              <span className="inline-flex items-center gap-2 text-red-600">
                <AlertCircle size={16} /> Couldn’t send your message. Email us at {CONTACT_EMAIL} instead.
              </span>
            )}
          </div>
        </form>
      </div>

      {/* Embedded Interactive Google Map (defaults to Bengaluru Main Branch) */}
      <div className="glass mt-10 overflow-hidden rounded-3xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/15 text-accent">
              <MapPin size={18} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-xl uppercase leading-none text-ink">
                  {activeBranch.name}
                </h3>
                <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent">
                  {activeBranch.badge}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink/65">{activeBranch.address}</p>
            </div>
          </div>

          <a
            href={activeBranch.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-accent"
          >
            Open in Google Maps <ExternalLink size={14} />
          </a>
        </div>

        <div className="relative h-[300px] w-full bg-ink/5 sm:h-[360px]">
          <iframe
            key={activeBranch.id}
            title={`Google Map — ${activeBranch.name}`}
            src={activeBranch.embedUrl}
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}
