# InvestKaro website

Marketing site for InvestKaro, an AMFI-registered Mutual Fund Distributor (ARN-327920) based in Hyderabad. Bilingual: English at `/en`, Hindi at `/hi`.

## Run it locally

Needs Node.js 20 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

## What is where

| Path | What it holds |
| --- | --- |
| `src/app/[lang]/page.tsx` | Home page, section order |
| `src/components/` | One file per section (Hero, FundHouses, WhyFunds, SipCalculator, ServicesBento, Workflow, LearnCards, Testimonials, CtaEnquiry, Footer) |
| `src/i18n/en.ts`, `src/i18n/hi.ts` | All page text. Change copy here, in both files |
| `src/i18n/index.ts` | Phone number and WhatsApp number |
| `public/logos/` | Fund house logos |
| `public/photos/`, `public/media/` | Photos and background videos. Sources and licences in `public/photos/CREDITS.json` |
| `scripts/check.mjs` | Automated checks (calculator maths, language switch, form, disclaimers). Run against a started server: `node scripts/check.mjs` |

## Before launch

- Testimonials are placeholders. Replace with real, consented client reviews.
- The Hindi copy is a draft and needs review by a native speaker.
- The enquiry form has no backend yet. It needs a CRM or form endpoint.
- Confirm which fund houses InvestKaro is empanelled with. HDFC, Kotak, Motilal Oswal and Bandhan logos are still missing.
- Social media links in the footer and mobile menu are placeholders.
- Stock photos and videos are stand-ins. Swap in the client's own where possible, and compress the two videos in `public/media/`.
