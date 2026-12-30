# The Flavour's Factory — website, ordering app and control room

Next.js app: customer site + kiosk-style ordering + Dosa Club loyalty + WhatsApp + Razorpay + kitchen/owner control room.

```bash
npm install
cp .env.example .env.local   # leave DATABASE_URL empty for preview mode
npm run dev                  # http://localhost:3000  · control room: /admin (PIN 1234 in preview)
npm test && npm run lint && npm run typecheck
```

- What's built and how to go live: `docs/GO-LIVE.md`
- Every environment variable: `docs/ENV-VARS.md`
- Database schema: `supabase/migrations/`
- Cloudflare Workers build: `npm run cf:build` / `npm run cf:deploy`
