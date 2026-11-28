# {{BUSINESS_NAME}}

@.claude/core-rules.md

## The business
- Trade: {{TRADE}} (HVAC / plumbing / electrical)
- Service area: {{SERVICE_AREA}}
- Phone: {{PHONE}} | Hours: {{HOURS}}
- Booking: {{BOOKING_METHOD}}
- Owner / contact: {{CONTACT_NAME}}

## What they bought
<!-- Delete what they didn't buy -->
- [ ] Business Website: mobile-first, click-to-call, booking/contact form, Google Business Profile, local SEO basics, privacy + terms pages
- [ ] Lead Machine: form / missed call -> Claude scores lead -> CRM -> instant text/email -> owner alert
- [ ] AI Front Desk: FAQ agent on their own docs; hands off to a human when unsure
- [ ] Fix-It: {{FIX_DESCRIPTION}}
- Monthly plan: {{MONTHLY_PLAN}}

## Scope (from the signed quote)
- In: {{SCOPE_IN}}
- Out: {{SCOPE_OUT}}
- Revisions: one round included. Anything else is a change request.

## Brand
- Colors: {{COLORS}}
- Logo: {{LOGO_PATH}}
- Voice: plain, local, trustworthy. No AI buzzwords on the site.

## Stack
- Site: static HTML/CSS/JS on Cloudflare Pages
- Automations: n8n ({{N8N_URL}})
- SMS: Twilio (A2P 10DLC status: {{A2P_STATUS}})
- CRM: {{CRM}}
- Claude API: client's own key, stored as env variable `ANTHROPIC_API_KEY`. Never in code.

## Rules for this repo
- Sends texts? {{YES_NO}}. If yes, run the sms-compliance skill before launch.
- Use the client's real business info only. Demo or test data stays fake.
- Done means: works on a phone, form submits, call button dials, page loads fast.
