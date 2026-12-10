// The 8 given tests. Do not change them. Add your own at the bottom.
function shop() { const k = createKhata(); accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Add customer"); return k; }

test("T1 (R3) Udhaar of 1,500 makes the balance 1,500", () => {
  const k = shop(); accepted(k.addUdhaar("0300-1", 1500, "2026-12-01")); equal(k.getBalance("0300-1"), 1500, "Balance");
});
test("T2 (R3) Payment of 500 makes the balance 1,000", () => {
  const k = shop(); k.addUdhaar("0300-1", 1500, "2026-12-01"); accepted(k.addPayment("0300-1", 500, "2026-12-02")); equal(k.getBalance("0300-1"), 1000, "Balance");
});
test("T3 (R1) The same phone number twice is refused", () => {
  const k = shop(); refused(k.addCustomer({ name: "Sara", phone: "0300-1", limit: 3000 }), "Second customer");
});
test("T4 (R2) Amounts of 0 and -100 are refused", () => {
  const k = shop(); refused(k.addUdhaar("0300-1", 0, "2026-12-01"), "Amount 0"); refused(k.addUdhaar("0300-1", -100, "2026-12-01"), "Amount -100"); equal(k.getBalance("0300-1"), 0, "Balance");
});
test("T5 (R4) Udhaar exactly up to the limit is accepted", () => {
  const k = shop(); k.addUdhaar("0300-1", 4000, "2026-12-01"); accepted(k.addUdhaar("0300-1", 1000, "2026-12-02")); equal(k.getBalance("0300-1"), 5000, "Balance");
});
test("T6 (R4, R6) Rs 1 above the limit is refused and the balance stays the same", () => {
  const k = shop(); k.addUdhaar("0300-1", 5000, "2026-12-01"); refused(k.addUdhaar("0300-1", 1, "2026-12-02")); equal(k.getBalance("0300-1"), 5000, "Balance");
});
test("T7 (R5) A payment bigger than the balance is refused", () => {
  const k = shop(); k.addUdhaar("0300-1", 1000, "2026-12-01"); refused(k.addPayment("0300-1", 1001, "2026-12-02")); equal(k.getBalance("0300-1"), 1000, "Balance");
});
test("T8 (R3) Two customers have separate balances", () => {
  const k = shop(); accepted(k.addCustomer({ name: "Sara", phone: "0300-2", limit: 3000 })); k.addUdhaar("0300-1", 700, "2026-12-01"); k.addUdhaar("0300-2", 200, "2026-12-01");
  equal(k.getBalance("0300-1"), 700, "Ahmed"); equal(k.getBalance("0300-2"), 200, "Sara");
});

// MY TESTS (write these after the client change)
test("T9 (R8) A future udhaar date is refused with an inline message", () => {
  const k = shop(); const pad = (n) => String(n).padStart(2, "0"); const iso = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); const now = new Date(); const today = iso(now); const yesterday = iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)); const tomorrow = iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  const future = k.addUdhaar("0300-1", 100, tomorrow); refused(future, "Future udhaar"); equal(future.error, "You cannot select a future date.", "Inline message");
  refused(k.addUdhaar("0300-1", 100, "not-a-date"), "Invalid udhaar date");
  accepted(k.addUdhaar("0300-1", 100, today)); accepted(k.addUdhaar("0300-1", 100, yesterday)); equal(k.getBalance("0300-1"), 200, "Balance");
});
test("T10 (R8) A future payment date is refused with an inline message", () => {
  const k = shop(); const pad = (n) => String(n).padStart(2, "0"); const iso = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); const now = new Date(); const today = iso(now); const tomorrow = iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)); accepted(k.addUdhaar("0300-1", 100, today));
  const future = k.addPayment("0300-1", 50, tomorrow); refused(future, "Future payment"); equal(future.error, "You cannot select a future date.", "Inline message");
  refused(k.addPayment("0300-1", 50, "not-a-date"), "Invalid payment date");
  accepted(k.addPayment("0300-1", 50, today)); equal(k.getBalance("0300-1"), 50, "Balance");
});
