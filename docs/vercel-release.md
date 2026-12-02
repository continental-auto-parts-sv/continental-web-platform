# Vercel release checklist

Use this checklist for the first production deployment and future releases.

## Project setup

- Import the GitHub repository into a company-owned Vercel team.
- Keep the framework preset on **Next.js** and the root directory at the
  repository root.
- Use `main` as the production branch.
- Leave the install, build, and output settings on Vercel's detected defaults.
- Keep Build Logs and Source Protection enabled.

The repository pins Node.js 22 through `package.json`. The email function runs
in North Virginia (`iad1`) with a 15-second maximum duration.

## Environment variables

Add the following variables in **Project Settings → Environment Variables**.
Apply the shared public configuration to Preview and Production. Enable the
form endpoint in Preview only when test email delivery is intentional.

| Variable | Production value | Scope |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://continentalautopartssv.com` | Preview, Production |
| `NEXT_PUBLIC_FORM_ENDPOINT` | `/api/inquiries` | Production; optional Preview |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Verified number, digits only | Preview, Production |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | `9pkob7ka` | Preview, Production |
| `NEXT_PUBLIC_SANITY_DATASET` | `production` | Preview, Production |
| `SANITY_API_TOKEN` | Read-only token, only if the dataset is private | Preview, Production |
| `RESEND_API_KEY` | Sending-only production key | Production |
| `RESEND_FROM_EMAIL` | `Continental Auto Parts <noreply@continentalautopartssv.com>` | Production |
| `CONTACT_TO_EMAIL` | Approved sales/contact mailbox | Production |
| `CAREERS_TO_EMAIL` | Approved recruitment mailbox | Production |

Do not add `SANITY_STUDIO_*` variables to the website project. The standalone
Studio is not part of the Vercel build.

If Preview email testing is enabled, give Preview its own sending key and safe
test recipient mailboxes. Otherwise leave `NEXT_PUBLIC_FORM_ENDPOINT` empty in
Preview so a review deployment cannot send real customer or recruitment mail.

## External service checks

- In Resend, confirm `continentalautopartssv.com` remains verified and the
  production API key has sending access.
- Send a production test from each form: quotation, special order, commercial
  request, and recruitment application.
- Confirm both messages arrive for every submission: the internal notification
  and the customer confirmation.
- If the Sanity dataset is private, use a read-only token. Never expose it with
  a `NEXT_PUBLIC_` prefix.
- Add the final production and preview origins to Sanity CORS only if browser-
  side authenticated Studio or preview features require them.

## Domain cutover

- Add `continentalautopartssv.com` and `www.continentalautopartssv.com` to the
  Vercel project before changing DNS.
- Choose the preferred production domain in Vercel and redirect the other host
  to it.
- Copy the exact DNS records Vercel provides into Network Solutions. Do not
  remove or replace the existing MX, SPF, DKIM, DMARC, or Zoho records.
- Wait for Vercel to report both the domain and TLS certificate as valid.

## Release verification

1. Run `npm ci` and `npm run check` from a clean checkout.
2. Review the Vercel Preview deployment on desktop and mobile.
3. Confirm `/robots.txt`, `/sitemap.xml`, and `/mercadito` load correctly.
4. Test all navigation, theme modes, forms, attachments, and email delivery.
5. Merge to `main` only after the preview passes.
6. Verify the production deployment and inspect the Vercel function logs for
   `/api/inquiries` after the test submissions.
