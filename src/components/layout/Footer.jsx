import { Instagram, Linkedin, Mail } from "lucide-react";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "../../data/siteData";

const SOCIAL_ICONS = {
  instagram: Instagram,
  linkedin: Linkedin,
};

export default function Footer() {
  return (
    <footer className="border-t border-ink/10 bg-white/40 px-6 py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex items-center gap-2.5">
          <img
            src="/images/thiran-mark.png"
            alt="Thiran 360 AI"
            width="28"
            height="28"
            className="h-7 w-7 object-contain"
          />
          <span className="text-xs font-medium text-ink/65">
            © {new Date().getFullYear()} Thiran360AI. All rights reserved.
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white/75 px-3.5 py-1.5 text-xs font-medium text-ink/75 transition hover:border-accent hover:text-accent"
          >
            <Mail size={14} /> {CONTACT_EMAIL}
          </a>
          {SOCIAL_LINKS.map((s) => {
            const Icon = SOCIAL_ICONS[s.id];
            return (
              <a
                key={s.id}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Follow Thiran360AI on ${s.name}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white/75 px-3.5 py-1.5 text-xs font-semibold text-ink/80 transition hover:border-accent hover:bg-accent hover:text-white"
              >
                <Icon size={14} /> {s.name}
              </a>
            );
          })}
        </div>
      </div>
    </footer>
  );
}
