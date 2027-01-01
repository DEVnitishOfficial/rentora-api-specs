# Contract review

What each API can do, in plain words. Details are in `specs/`.

## Property
| You can | Endpoint |
|---|---|
| Finish sign-up, see and change the business | `POST /v1/orgs`, `GET` `PATCH /v1/org` |
| Add, change and archive buildings | `/v1/properties`, `/v1/properties/{id}` |
| Manage floors, room types and house rules | `/v1/properties/{id}/floors`, `/room-types`, `/house-rules` |
| Add rooms 101 to 110 at once | `POST /v1/properties/{id}/rooms` |
| Find a room by number or vacancy | `GET /v1/rooms?number=101` |
| Add photos, switch the listing on or off | `/v1/properties/{id}/photos`, `/listing` |
| Search rooms without login | `GET /v1/public/listings` |
| Reveal the owner's number after a bot check | `POST /v1/public/listings/{id}/reveal-phone` |
| Verify or suspend an owner (Rentora only) | `PUT /v1/admin/orgs/{id}/status` |

## Renter
| You can | Endpoint |
|---|---|
| Add, find and correct renters | `/v1/renters`, `/v1/renters/{id}` |
| Move in, change the rent, move out | `POST /v1/leases`, `/rent-changes`, `/end` |
| Give a renter their data, or delete it | `/v1/renters/{id}/export`, `/erase` |

## Billing
| You can | Endpoint |
|---|---|
| Set the electricity rate, fixed charges and UPI ID | `/v1/properties/{id}/settings` |
| See which rooms need a reading, enter it | `/reading-sheet`, `POST /v1/rooms/{id}/readings` |
| List invoices by status, month or building | `GET /v1/invoices?status=overdue` |
| Add a fine or a discount to the next invoice | `POST /v1/leases/{id}/adjustments` |
| Record a payment, or undo a mistake | `POST /v1/leases/{id}/payments`, `/v1/payments/{id}/reverse` |
| Track the deposit: received, deducted, refunded | `/v1/leases/{id}/deposit-entries` |
| See the month's totals | `GET /v1/dashboard?month=2026-12` |

Invoices are created by a daily job, so there is no "create invoice" endpoint.

## Document
Upload, list, open for 5 minutes, delete, and see who opened a file: `/v1/documents`.

## Notification
Alerts in the website (`/v1/notifications`) and a choice of which also go to email (`/v1/preferences`).

## Example: Ravi moves into 101-B
1. `POST /v1/renters` with his details and consent.
2. `POST /v1/documents`, then upload his driving licence.
3. `POST /v1/leases` with unit, rent ₹9,000 and start date 15 Nov. This sends `lease.started`.
4. Property marks 101-B as occupied. Billing creates the first invoice.
5. `POST /v1/leases/{id}/payments` with `amount_paise: 900000, method: cash`.

## Questions for the product owner
| # | Question | What the contract assumes |
|---|---|---|
| 1 | Ravi paid until 14 Dec but leaves on 30 Nov. Does he get rent back? | No. The owner can add a discount |
| 2 | Is there an automatic late fee? | No. The owner adds a charge by hand |
| 3 | Can the public see the exact address? | No, only area and city |
| 4 | Do all rooms in a building pay the same electricity rate and sweeper charge? | Yes. Differences are handled with adjustments |
