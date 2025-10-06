# Data Model Overview

## Entities
- **User** (`id`, `email`, `role`) – authentication principal with optional one-to-one relationship to `Doula` or `Client` profiles.
- **Client** – intake data, risk flags, consent, many `Match` records.
- **Doula** – profile, languages, capacity, related `Match` records.
- **Match** – join table linking `Client` and `Doula` with `score`, `signals`, and `status` enum (`pending`, `proposed`, `claimed`, `declined`).
- **Claim** – audit log referencing `Match` and `User`, capturing actions such as claimed/released.
- **SystemSetting** – key/value store for algorithm weights and configuration.
- **Account/Session/VerificationToken** – NextAuth tables for email magic link flows.

## Relationships
- `User` 1—1 `Doula`
- `User` 1—1 `Client`
- `Client` 1—N `Match`
- `Doula` 1—N `Match`
- `Match` 1—N `Claim`

Diagram (textual):
```
User (role)
  ├── Doula (languages[], capacity)
  │     └── Match (score, status)
  │           └── Claim (action, actorId)
  └── Client (riskFlags[], supportNeeds[])
        └── Match (score, status)
```

See `prisma/schema.prisma` for full SQL-equivalent schema.
