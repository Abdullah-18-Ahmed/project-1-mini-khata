(function () {
  const STORAGE_KEY = "miniKhataData";

  function loadSavedData() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw === null) {
        return undefined;
      }
      return JSON.parse(raw);
    } catch (error) {
      return undefined;
    }
  }

  function save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(khata.getData()));
    } catch (error) {
      return;
    }
  }

  const khata = createKhata(loadSavedData());

  function byId(id) {
    return document.getElementById(id);
  }

  function showMessage(element, text, ok) {
    element.textContent = text;
    element.className = "message " + (ok ? "ok" : "error");
  }

  function readNumber(value) {
    if (value.trim() === "") {
      return NaN;
    }
    return Number(value);
  }

  function setDateLimits() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const today = now.getFullYear() + "-" + month + "-" + day;
    byId("udhaar-date").max = today;
    byId("payment-date").max = today;
  }

  function renderCustomers() {
    const list = byId("customer-list");
    const data = khata.getData();

    list.innerHTML = "";

    if (data.customers.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = "No customers yet.";
      list.appendChild(empty);
      return;
    }

    data.customers.forEach(function (customer) {
      const row = document.createElement("div");
      row.className = "customer";

      const info = document.createElement("div");
      info.className = "customer-info";

      const name = document.createElement("strong");
      name.textContent = customer.name;

      const phone = document.createElement("span");
      phone.textContent = customer.phone;

      const limit = document.createElement("span");
      limit.textContent = "Limit: Rs " + customer.limit;

      info.appendChild(name);
      info.appendChild(phone);
      info.appendChild(limit);

      const balance = document.createElement("div");
      balance.className = "customer-balance";
      balance.textContent = "Balance: Rs " + khata.getBalance(customer.phone);

      row.appendChild(info);
      row.appendChild(balance);
      list.appendChild(row);
    });
  }

  byId("customer-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const result = khata.addCustomer({
      name: byId("customer-name").value,
      phone: byId("customer-phone").value,
      limit: readNumber(byId("customer-limit").value)
    });
    const message = byId("customer-message");

    if (result.ok) {
      showMessage(message, "Customer added.", true);
      event.target.reset();
      save();
      renderCustomers();
    } else {
      showMessage(message, result.error, false);
    }
  });

  byId("udhaar-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const result = khata.addUdhaar(
      byId("udhaar-phone").value,
      readNumber(byId("udhaar-amount").value),
      byId("udhaar-date").value
    );
    const message = byId("udhaar-message");

    if (result.ok) {
      showMessage(message, "Udhaar added.", true);
      event.target.reset();
      save();
      renderCustomers();
    } else {
      showMessage(message, result.error, false);
    }
  });

  byId("payment-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const result = khata.addPayment(
      byId("payment-phone").value,
      readNumber(byId("payment-amount").value),
      byId("payment-date").value
    );
    const message = byId("payment-message");

    if (result.ok) {
      showMessage(message, "Payment received.", true);
      event.target.reset();
      save();
      renderCustomers();
    } else {
      showMessage(message, result.error, false);
    }
  });

  setDateLimits();
  renderCustomers();
})();
