# tasks.md: small steps in order

Write the tasks in order. Each one needs its rule numbers and a check.

- [X] Task 1 (R7): Build `createKhata(savedData)` and `getData()` that start empty, restore from saved data, and ignore corrupted data. Check: a new khata starts empty; a khatas restored from its own `getData()` has the same data; broken data starts empty without errors.
- [X] Task 2 (R1, R6): Build `addCustomer({ name, phone, limit })` with validation and duplicate-normalized-phone refusal. Check: valid customer accepted; empty name/phone, limit <= 0, and duplicate phone refused with a clear error.
- [X] Task 3 (R2, R3): Build `getBalance(phone)` and the entry storage it relies on. Check: balance equals udhaar minus payments; each customer is separate.
- [X] Task 4 (R2, R4, R6): Build `addUdhaar(phone, amount, date)`. Check: amount 0 or negative refused; amount above limit refused with balance unchanged; exactly-at-limit accepted.
- [X] Task 5 (R2, R5, R6): Build `addPayment(phone, amount, date)`. Check: amount 0 or negative refused; payment greater than balance refused with balance unchanged; payment equal to balance accepted.
- [X] Task 6 (R6): Wire forms and buttons in `ui.js` to the logic functions and show inline messages for refusals. Check: refusals show a clear inline message and change nothing.
- [X] Task 7 (R7): Save with `getData()` to `localStorage` after every accepted change and load on startup. Check: add data, refresh, and confirm it is still there.
- [ ] Task 8 (R8, R6): Add date validation to `addUdhaar` and `addPayment` (valid YYYY-MM-DD, today or earlier), set both date inputs' `max` to today in `ui.js`, and add tests T9–T10 at the bottom of `tests.js`. Check: future dates are refused with the inline message "You cannot select a future date." and nothing changes; invalid or empty dates are refused with a clear inline message; today and yesterday are accepted; T9–T10 pass.
- [ ] Task 9 (R1–R8): Run the given tests T1–T8 plus T9–T10 and manual checks. Check: all T1–T10 pass; manual checks for duplicate phone, over-limit udhaar, overpayment, future/invalid dates, inline messages, and refresh behave correctly.
