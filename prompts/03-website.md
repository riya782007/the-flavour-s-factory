---
tool: codex
model: terra
effort: medium
branch: feat/website
---

Read AGENTS.md first and follow it. Work on a new git branch named `feat/website`. When done, run lint, typecheck and tests, commit, and reply with: what changed, how to test it, and any env vars or manual steps the owner must do.
Build the public website pages in `app/(site)/`: Home (hero with signature dosa photo placeholder, "Join the Dosa Club" CTA),
Menu (data from `lib/menu.ts` — categories, veg markers, prices in ₹), Visit Us (Connaught Place address placeholder,
Google Maps embed, timings, call + WhatsApp buttons), and a footer.
- Mobile-first, Lighthouse ≥ 95 on mobile for performance/accessibility/SEO.
- next/image for images, metadata + OpenGraph per page, JSON-LD `Restaurant` schema, sitemap.ts, robots.ts.
- Use the brand tokens from Tailwind config. Tasteful, not template-looking.
If I attach screenshots or a design, match them closely.
