# ORVANA notifications setup

The in-app notification center and browser alerts work without a messaging provider. Browser alerts are generated while an authorized admin page remains open and polls for new notifications; they are not a closed-browser push service.

## Automatic WhatsApp viewing reminders

The scheduled GitHub Actions workflow calls `/api/cron/whatsapp-reminders` every 15 minutes. It sends approved WhatsApp template messages for viewings approximately 24 hours and 2 hours before the appointment.

Only leads with a recorded `consent_at` value are eligible. Numbers are normalized to Egypt's international format. Duplicate reminders are blocked by a unique event key. Failed deliveries retry up to three attempts.

### Required Cloudflare Pages production secrets

Add these under the `orvana-pro` Pages project, Production environment:

- `ORVANA_CRON_SECRET`: a randomly generated secret of at least 32 characters.
- `WHATSAPP_ACCESS_TOKEN`: a Meta WhatsApp Cloud API access token. Prefer a long-lived System User token.
- `WHATSAPP_PHONE_NUMBER_ID`: the WhatsApp Business phone number ID from Meta.
- `WHATSAPP_API_VERSION`: the Graph API version enabled for the Meta app, e.g. `v23.0`.
- `WHATSAPP_VIEWING_TEMPLATE`: the exact approved template name.
- `WHATSAPP_TEMPLATE_LANGUAGE`: the approved template language code, usually `ar`.

### Required GitHub Actions secret

In repository Settings → Secrets and variables → Actions, add `ORVANA_CRON_SECRET` with exactly the same value as the Cloudflare secret.

Generate the secret locally (do not paste it into chat or commit it), for example:

```bash
openssl rand -hex 32
```

After adding Cloudflare production secrets, redeploy the Pages project so the Functions runtime receives them. GitHub's scheduled workflow can then be run manually once from Actions to verify its configuration.

### Meta message template

Create and get approval for a Utility template with three body variables, in this order:

```
مرحباً {{1}}، تذكير بموعد معاينة {{2}} بتاريخ {{3}}. نرجو تأكيد الحضور أو التواصل مع فريق ORVANA لتعديل الموعد.
```

Set `WHATSAPP_VIEWING_TEMPLATE` to that template's exact name and `WHATSAPP_TEMPLATE_LANGUAGE` to its approved language code. Meta may require different wording or template review; the API sends only the approved template, never a free-form outbound message.

## Delivery verification

After configuration:
1. Submit a website inquiry and explicitly check its WhatsApp consent box.
2. Schedule a viewing roughly 24 hours or 2 hours ahead.
3. Run the scheduled workflow manually from GitHub Actions.
4. Check the workflow response and `notification_deliveries` table for `sent`, `failed`, or `pending`.

No customer message is sent until the Meta credentials and approved template are configured.
