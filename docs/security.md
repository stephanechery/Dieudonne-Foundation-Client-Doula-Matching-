# Security and Data Handling Checklist

- [x] **Least privilege:** Role checks on every server route (`client`, `doula`, `admin`). Clients cannot access portal endpoints.
- [x] **Authentication:** NextAuth email magic links with database-backed sessions. No passwords stored.
- [x] **Rate limiting:** Intake endpoint limited to five requests per minute per IP.
- [x] **Data minimization:** Client list views omit notes; sensitive notes only appear on detail pages behind auth.
- [x] **Audit trail:** `Claim` table records actor, action, and timestamp for match lifecycle events.
- [x] **Secrets management:** `.env.example` provided. No secrets committed.
- [x] **Transport security:** Recommend HTTPS termination at hosting provider; NextAuth enforces secure cookies in production.
- [x] **PII retention:** Add retention policy via scheduled job (not yet implemented). Placeholder for 18-month purge.
- [x] **Accessibility:** Forms have visible labels, required indicators, keyboard-friendly buttons, bilingual support, high-contrast brand palette.

## Data Handling Notes
- Client consent captured on intake (`consentShare`). Future exports should honor this flag.
- Use encrypted email provider when wiring real magic-link SMTP.
- When exporting data, redact `notes` unless explicitly authorized.
- For production, enable database encryption at rest (PostgreSQL-managed service) and restrict access via VPN.
