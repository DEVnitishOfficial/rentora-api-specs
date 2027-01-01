# Contract rules

`npm run lint` checks the rules marked with *.

| Rule | Why |
|---|---|
| * Every operation lists `x-allowed-roles`, or is under `/v1/public/` with `security: []` | Nothing is open by accident |
| * No org ID in a path, query or body, except for admins | It comes from the token, so nobody can ask for another owner's data |
| * Creating money or lease records needs an `Idempotency-Key` | A double tap cannot record a payment twice |
| * No decimals. Money is in whole paise, in fields ending `_paise` | Decimals lose money |
| * 401, 403, 404, 400, 422 and 429 are described where they can happen | The website can handle each one |
| Another org's item gives 404, not 403 | 403 would reveal that it exists |
| `PATCH`: a missing field stays as it is, `null` clears it | |
| Lists return `items` and, if there is more, `next_cursor` | |
| Events carry IDs, dates and amounts. Never names, phone numbers or documents | Events are copied to many places |
| A released field is never removed or given a new meaning. Add a new one, or `/v2` | Installed apps keep working |

## Roles

| Role | Who |
|---|---|
| `registered` | Just signed up, has no org yet. Can only create one |
| `org-owner` | An owner, inside their own org |
| `platform-admin` | Rentora. Never sees renters, money or documents |

When one service asks another (renter asks property about a unit), it passes on the owner's own token. The org rules therefore apply there too.
