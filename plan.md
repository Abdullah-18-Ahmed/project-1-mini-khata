# plan.md: HOW we will build it

## Files
(What does each file do?)
- `index.html`: the page. Forms and a customer list. Loads CSS and the scripts with normal `<script>` tags (not `type="module"`).
- `ui.js`: reads the forms and buttons, calls `logic.js`, shows results and inline error messages, and saves/loads data with `localStorage`.
- `logic.js`: the rules only (R1–R8). Does not touch the page or `localStorage`.
- `style.css`: simple styling for the page.

## Data
(What do we save, and what does it look like?)
- `getData()` returns a plain object, for example:
  - `{ customers: [ { name, phone, limit, entries: [ { type, amount, date } ] } ] }`
  - `phone` is stored as typed; matching uses a normalized phone.
  - `type` is `"udhaar"` or `"payment"`; `amount` is a whole number; `date` looks like "2026-12-09" and must be a valid date, today or earlier (R8).
- `createKhata(savedData)` rebuilds the same state from `savedData`; if `savedData` is missing, invalid or corrupted, it starts empty.
- Balance is always derived from entries (sum of udhaar minus sum of payments), never stored by hand (R3).
- `ui.js` saves the result of `getData()` to `localStorage` after every accepted change (R7).
- `ui.js` sets each date input's `max` to today, so the picker cannot choose a future date (R8); `logic.js` still enforces the rule.

## Functions
(Which function follows which rule?)
- `createKhata(savedData)`: builds state, restores from saved data, handles missing/corrupted data (R7).
- `addCustomer({ name, phone, limit })`: validates name, phone and limit, rejects duplicate normalized phone (R1).
- `addUdhaar(phone, amount, date)`: validates whole amount > 0, finds customer, rejects amount that exceeds the limit, and rejects an invalid or future date (R2, R4, R8).
- `addPayment(phone, amount, date)`: validates whole amount > 0, finds customer, rejects amount greater than the balance, and rejects an invalid or future date (R2, R5, R8).
- `getBalance(phone)`: returns sum of udhaar minus sum of payments for that customer (R3).
- `getData()`: returns the data to save (R1–R8).
- Every add function returns `{ ok: true }` or `{ ok: false, error: "clear message" }`; on refusal nothing changes (R6).
- Date rule (R8): a transaction date must be a valid "YYYY-MM-DD" date and today or earlier, using the local device date. Invalid or future dates are refused with `{ ok: false, error }` and nothing changes (R6). A future date shows the inline message "You cannot select a future date."

## How we will test
- Open `tests.html` in the browser and confirm T1–T8 pass (these tests are not changed) and T9–T10 (R8) pass.
- Manual checks in `index.html`: duplicate phone, over-limit udhaar, overpayment, future/invalid dates, and inline messages for refusals (R1, R4, R5, R6, R8).
- A future date shows the inline message "You cannot select a future date." and changes nothing (R6, R8).
- Refresh the page and confirm data is unchanged (R7).
- Clear `localStorage` and reload to confirm a clean start without errors (R7).
