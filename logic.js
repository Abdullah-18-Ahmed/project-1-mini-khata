function createKhata(savedData) {
  let customers = [];

  function isValidEntry(entry) {
    return entry !== null && typeof entry === "object" &&
      (entry.type === "udhaar" || entry.type === "payment") &&
      typeof entry.amount === "number" && isFinite(entry.amount) &&
      typeof entry.date === "string";
  }

  function isValidCustomer(customer) {
    return customer !== null && typeof customer === "object" &&
      typeof customer.name === "string" &&
      typeof customer.phone === "string" &&
      typeof customer.limit === "number" && isFinite(customer.limit) &&
      Array.isArray(customer.entries) &&
      customer.entries.every(isValidEntry);
  }

  function restore(data) {
    if (data === null || typeof data !== "object" || !Array.isArray(data.customers)) {
      return [];
    }
    if (!data.customers.every(isValidCustomer)) {
      return [];
    }
    return data.customers.map(function (customer) {
      return {
        name: customer.name,
        phone: customer.phone,
        limit: customer.limit,
        entries: customer.entries.map(function (entry) {
          return { type: entry.type, amount: entry.amount, date: entry.date };
        })
      };
    });
  }

  function normalizePhone(phone) {
    return phone.replace(/[\s-]/g, "");
  }

  function addCustomer(input) {
    const customer = input || {};
    const name = customer.name;
    const phone = customer.phone;
    const limit = customer.limit;

    if (typeof name !== "string" || name.trim() === "") {
      return { ok: false, error: "Name is required." };
    }
    if (typeof phone !== "string" || phone.trim() === "") {
      return { ok: false, error: "Phone number is required." };
    }
    const normalized = normalizePhone(phone);
    if (normalized === "") {
      return { ok: false, error: "Phone number is required." };
    }
    if (typeof limit !== "number" || !isFinite(limit) || Math.floor(limit) !== limit || limit <= 0) {
      return { ok: false, error: "Limit must be a whole number above 0." };
    }
    const duplicate = customers.some(function (existing) {
      return normalizePhone(existing.phone) === normalized;
    });
    if (duplicate) {
      return { ok: false, error: "A customer with this phone number already exists." };
    }

    customers.push({ name: name, phone: phone, limit: limit, entries: [] });
    return { ok: true };
  }

  function findCustomer(phone) {
    if (typeof phone !== "string") {
      return null;
    }
    const normalized = normalizePhone(phone);
    for (let i = 0; i < customers.length; i++) {
      if (normalizePhone(customers[i].phone) === normalized) {
        return customers[i];
      }
    }
    return null;
  }

  function isValidAmount(amount) {
    return typeof amount === "number" && isFinite(amount) &&
      Math.floor(amount) === amount && amount > 0;
  }

  function pad2(number) {
    return number < 10 ? "0" + number : String(number);
  }

  function todayString() {
    const now = new Date();
    return now.getFullYear() + "-" + pad2(now.getMonth() + 1) + "-" + pad2(now.getDate());
  }

  function isValidDate(date) {
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return false;
    }
    const parts = date.split("-").map(Number);
    const parsed = new Date(parts[0], parts[1] - 1, parts[2]);
    return parsed.getFullYear() === parts[0] &&
      parsed.getMonth() === parts[1] - 1 &&
      parsed.getDate() === parts[2];
  }

  function validateDate(date) {
    if (!isValidDate(date)) {
      return "Please enter a valid date (YYYY-MM-DD).";
    }
    if (date > todayString()) {
      return "You cannot select a future date.";
    }
    return null;
  }

  function addUdhaar(phone, amount, date) {
    if (!isValidAmount(amount)) {
      return { ok: false, error: "Amount must be a whole number above 0." };
    }
    const dateError = validateDate(date);
    if (dateError !== null) {
      return { ok: false, error: dateError };
    }
    const customer = findCustomer(phone);
    if (customer === null) {
      return { ok: false, error: "No customer found with this phone number." };
    }
    if (getBalance(customer.phone) + amount > customer.limit) {
      return { ok: false, error: "This udhaar would go over the customer's limit." };
    }

    customer.entries.push({ type: "udhaar", amount: amount, date: date });
    return { ok: true };
  }

  function addPayment(phone, amount, date) {
    if (!isValidAmount(amount)) {
      return { ok: false, error: "Amount must be a whole number above 0." };
    }
    const dateError = validateDate(date);
    if (dateError !== null) {
      return { ok: false, error: dateError };
    }
    const customer = findCustomer(phone);
    if (customer === null) {
      return { ok: false, error: "No customer found with this phone number." };
    }
    if (amount > getBalance(customer.phone)) {
      return { ok: false, error: "Payment cannot be more than the balance." };
    }

    customer.entries.push({ type: "payment", amount: amount, date: date });
    return { ok: true };
  }

  function getBalance(phone) {
    const customer = findCustomer(phone);
    if (customer === null) {
      return 0;
    }
    let balance = 0;
    for (let i = 0; i < customer.entries.length; i++) {
      const entry = customer.entries[i];
      if (entry.type === "udhaar") {
        balance += entry.amount;
      } else {
        balance -= entry.amount;
      }
    }
    return balance;
  }

  function getData() {
    return {
      customers: customers.map(function (customer) {
        return {
          name: customer.name,
          phone: customer.phone,
          limit: customer.limit,
          entries: customer.entries.map(function (entry) {
            return { type: entry.type, amount: entry.amount, date: entry.date };
          })
        };
      })
    };
  }

  customers = restore(savedData);

  return {
    addCustomer: addCustomer,
    addUdhaar: addUdhaar,
    addPayment: addPayment,
    getBalance: getBalance,
    getData: getData
  };
}
