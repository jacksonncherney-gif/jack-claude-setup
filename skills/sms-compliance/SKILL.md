---
name: sms-compliance
description: Check a client build before it sends text messages (missed-call text-back, follow-ups, reminders, review requests). Use whenever a feature sends SMS to US consumers or before submitting A2P 10DLC registration.
---

# SMS compliance check (A2P 10DLC)

Not legal advice. Rules change, so confirm against Twilio's current A2P 10DLC docs before submitting.

Check each item and report pass / fail / missing:

1. **Live privacy policy URL** on the client's site, mentioning SMS and that phone numbers aren't sold or shared for marketing.
2. **Live terms & conditions URL** with an SMS section: message types, frequency, "Msg & data rates may apply", how to opt out (STOP) and get help (HELP).
3. **Opt-in form** that collects consent clearly:
   - An unchecked checkbox, not pre-checked, not required to submit the form
   - Disclosure text next to it naming the business, message types, frequency, rates, STOP/HELP
   - Links to the privacy policy and terms
   - Consent is for this one business only (one-to-one)
4. **Every automated text** identifies the business and the first message includes opt-out instructions.
5. **No texts to anyone who didn't opt in.** Missed-call text-back: confirm the flow and wording fit the registered campaign use case.
6. **Registration details ready:** legal business name, EIN, address, website, campaign description, sample messages that match what the flows actually send. An LLC or corporation registers as a business, never as a Sole Proprietor (Twilio rejects that, error 30915).
7. **Opt-out words all work.** Replies of stop, quit, end, revoke, opt out, cancel or unsubscribe (any capitalization) stop all further texts. Test each word against the real n8n flow. A plain-language request ("please don't text me") gets flagged to the owner instead of ignored. Honor opt-outs right away (the legal maximum is 10 business days).
8. **One opt-out list for every flow.** Text-back, follow-ups, reminders and review requests all check the same suppression list before sending.
9. **Each message type is labeled** informational (reply to their request, appointment reminder) or marketing (review request, promo). A marketing opt-out stops all marketing. When unsure, treat any opt-out as stopping everything.
10. **Quiet hours.** No automated texts before 8am or after 9pm in the recipient's time zone; 8pm in Florida, Oklahoma and Washington; Texas Mon-Sat 9am-9pm, Sunday noon-9pm. Texts that fall outside get queued to the next allowed window. Test it with a fake late-night lead.
11. **Proof of opt-in is saved** for every lead: the time, the page URL and the exact consent text they saw.

Registration fees are non-refundable. Don't tell Jack it's ready to submit until every item passes.

Last reviewed: 2026-11-28 (FCC opt-out rules in force since 2025-2026, state mini-TCPA laws, Twilio 2026 changes). If this date is more than 6 months old, check the current FCC, CTIA and Twilio rules first and update this list.
