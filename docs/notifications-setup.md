# ORVANA PRO notifications and customer contact

## In-app notifications

The admin notification center records important activity and upcoming reminders. Browser alerts can be enabled from the admin workspace. They are shown while the authorized admin page remains open and checks for new notifications; they are not a closed-browser push service.

## Manual WhatsApp contact

No WhatsApp Business API, scheduled messaging, external token, or automatic customer message is required.

In **Management → Customer inquiries**, each inquiry displays the customer's phone number and a **Contact via WhatsApp with prepared message** link. The link opens WhatsApp with a message ready to review and send. The message includes:

- The customer's name and ORVANA introduction.
- The property title, or a generic inquiry label when no property was selected.
- The customer's written comment, when provided.
- A courteous invitation to discuss details or arrange a suitable contact time.

The employee reviews the message and presses Send in WhatsApp. The message is not sent automatically, and the employee can edit it before sending.

The reminders section also provides a manual WhatsApp link for upcoming viewings and follow-ups.

## Historical database migration

Migration `009_whatsapp_reminder_delivery.sql` was previously applied while evaluating automated reminders. Its delivery table is no longer used by the application. It is retained as migration history; no production data or database objects are dropped as part of this change.
