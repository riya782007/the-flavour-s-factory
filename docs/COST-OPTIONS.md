# Hosting and running cost options (Dec 2026)

Assumes about 3,000 Dosa Club members, 6,000 WhatsApp marketing messages a month, and a few thousand
website and QR page visits a day. USD prices converted at about ₹85/$. Check the live price pages before you pay.

## The biggest cost is WhatsApp, not hosting
| Item | Rate (India, before 18% GST) | 6,000 msgs/month |
|---|---|---|
| Marketing template (offers, win-back) | ≈ ₹0.86 per message | ≈ ₹5,200 |
| Utility template (points earned, reward ready) | ≈ ₹0.12 per message | ≈ ₹700 |
| Replies inside a 24h window the customer opened | free / very low | ~₹0 |

Ways to cut it: send win-back only to people likely to come back (lapsed 30–90 days, opted in,
not messaged in the last 14 days); send points/reward updates as *utility* templates, not marketing;
put a "Reply POINTS" prompt on the table QR so customers open the free 24h window themselves.
Those three rules can cut the WhatsApp bill by 40–60%.

## Hosting + background jobs + AI
| Option | Web hosting | Daily jobs (win-back, sync) | AI lines | Approx. monthly |
|---|---|---|---|---|
| **A. Vercel + AWS** (current plan) | Vercel **Pro $20** (Hobby is personal/non-commercial only, so a restaurant must use Pro) | AWS Lambda + EventBridge: inside the always-free tier, ~$0 | Bedrock Claude Haiku: < $1 | **≈ ₹1,800** |
| **B. Cloudflare + AWS for AI** (recommended) | Cloudflare Workers: free plan (100k requests/day), or $5 paid plan if needed | Cloudflare Cron Triggers in the same Worker: $0 | Bedrock Claude Haiku: < $1 (or Cloudflare Workers AI free tier) | **≈ ₹0–500** |
| C. All AWS (Amplify Gen 2) | Amplify Hosting pay-as-you-go (12-month free tier, then a few $) | Lambda + EventBridge: ~$0 | Bedrock: < $1 | ≈ ₹200–600, more setup work |

Supabase stays on the free plan in every option (500 MB DB is plenty). A free project pauses after a
week without activity; the daily job keeps it awake.

## Recommendation
**Option B.** It saves about ₹1,300–1,800 a month against Vercel Pro and has one fewer cloud to
manage for jobs. Trade-offs:
- Next.js on Cloudflare runs through an adapter (Cloudflare now points new apps to vinext; OpenNext
  for existing ones). Most App Router features work, but some Next.js extras (image optimisation
  config, some caching APIs) need care. The site and QR page are simple, so this is low risk.
- Keep the Vercel project for free preview deploys while developing; go live on Cloudflare.
- Keep AWS only for Bedrock (pay per use) or drop it entirely with Workers AI.

If you'd rather avoid adapters and keep the simplest Next.js experience, Option A (Vercel Pro) is the
safe choice at about ₹1,800/month.

Sources: [Vercel Hobby plan](https://vercel.com/docs/plans/hobby),
[Vercel fair use](https://vercel.com/docs/limits/fair-use-guidelines),
[Cloudflare Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/),
[Next.js on Cloudflare (OpenNext)](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/),
[AWS Amplify pricing](https://aws.amazon.com/amplify/pricing/),
[Meta WhatsApp pricing](https://developers.facebook.com/docs/whatsapp/pricing),
[India WhatsApp rates (MyOperator)](https://myoperator.com/blog/whatsapp-business-api-pricing-india-2026).
