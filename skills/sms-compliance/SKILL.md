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
6. **Registration details ready:** legal business name, EIN, address, website, campaign description, sample messages that match what the flows actually send.

Registration fees are non-refundable. Don't tell Jack it's ready to submit until every item passes.
