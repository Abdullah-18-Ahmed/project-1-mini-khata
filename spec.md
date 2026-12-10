# spec.md: WHAT we are building

## Goal
An offline shop-ledger page for a small Karachi shopkeeper, replacing a paper khata so they can see who owes how much and avoid mistakes.

## Features
- Add a customer (name, phone, udhaar limit)
- Add udhaar
- Receive a payment
- Show every customer with their balance
- Keep the data after refreshing the page

## Rules
(Use the same numbers as client-brief.md.)
- R1: A customer needs a name, a phone number and an udhaar limit (whole rupees, above 0). Two customers cannot have the same phone number (compared after normalization).
- R2: Udhaar and payment amounts are whole rupees, more than 0.
- R3: Balance = all udhaar minus all payments. Each customer has a separate balance.
- R4: New udhaar cannot take the balance above the limit. Exactly at the limit is allowed.
- R5: A payment cannot be more than the balance.
- R6: If something is refused, nothing changes and the page shows a clear inline message.
- R7: The data is still there after refreshing the page.
- R8: Transaction dates cannot be in the future. Only today's date or an earlier date is allowed.

## Edge cases
(What can go wrong? What should the app do then?)
- Phone normalization: trim whitespace and remove spaces/hyphens when comparing (so "0300-1" equals "03001"); store and display the phone as typed.
- Duplicate phone (after normalization) -> refused, inline message (R1, R6).
- Unknown phone on addUdhaar or addPayment -> refused, inline message (R6).
- Empty name, empty phone or limit <= 0 -> refused, inline message (R1, R6).
- Amount 0, negative or not a whole number -> refused, inline message (R2, R6).
- Udhaar that would take the balance above the limit -> refused, balance unchanged (R4, R6).
- Udhaar that lands exactly on the limit -> accepted (R4).
- Payment greater than the balance -> refused, balance unchanged (R5, R6).
- Payment equal to the balance -> accepted, balance becomes 0 (R3).
- Any refused action leaves all saved data unchanged (R6).
- First load with empty localStorage -> starts clean without crashing (R7).
- Corrupted or invalid saved data -> start empty without crashing (R7).
- After refresh, customers, entries and balances are unchanged (R7).


## Not included
(What are we NOT building?)
- No login / authentication system will be implemented.
- No online payment.
- No SMS.
- R8 (used by test T9) is deferred to a later version; not part of v1.

## Change log
- Version 1: first version (R1–R7)
- Version 1.1: R8 added in specs.md
