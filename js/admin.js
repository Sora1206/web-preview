const DEMO_PASSWORD = "raya2027";
const STORAGE_KEY = "raya_preview_bookings";
const TIME_SLOTS = [
  "10:00 AM", "10:45 AM", "11:30 AM",
  "01:30 PM", "02:15 PM", "03:00 PM",
  "04:00 PM", "04:45 PM"
];
const PACKAGE_LIMITS = { "Setup 1": 6, "Setup 2": 8, "Setup 3": 12 };
let bookings = [];
let selectedAdminTime = "";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function csvValue(value) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

function loadBookings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    bookings = Array.isArray(saved) ? saved : [];
  } catch {
    bookings = [];
  }
}

function saveBookings() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

function renderStats() {
  const pending = bookings.filter(item => item.status === "PENDING").length;
  const confirmed = bookings.filter(item => item.status === "CONFIRMED").length;

  document.getElementById("stats").innerHTML = [
    ["Total", bookings.length],
    ["Pending", pending],
    ["Confirmed", confirmed],
    ["Setup 1", bookings.filter(item => item.package_name === "Setup 1").length],
    ["Setup 2", bookings.filter(item => item.package_name === "Setup 2").length],
    ["Setup 3", bookings.filter(item => item.package_name === "Setup 3").length]
  ].map(([label, value]) =>
    `<div class="stat-box"><strong>${value}</strong>${label}</div>`
  ).join("");
}

function renderTable() {
  const filterDate = document.getElementById("filter-date").value;
  const query = document.getElementById("search-bookings").value.trim().toLocaleLowerCase();
  const rows = bookings.filter(item => {
    const matchesDate = !filterDate || item.booking_date === filterDate;
    const matchesQuery = !query ||
      item.id.toLocaleLowerCase().includes(query) ||
      item.customer_name.toLocaleLowerCase().includes(query);
    return matchesDate && matchesQuery;
  });

  if (rows.length === 0) {
    document.getElementById("bookings-tbody").innerHTML =
      `<tr><td colspan="9" class="no-results">No bookings found.</td></tr>`;
    return;
  }

  document.getElementById("bookings-tbody").innerHTML = rows.map(item => `
    <tr>
      <td><strong>${escapeHtml(item.id)}</strong></td>
      <td>${escapeHtml(item.booking_date)}</td>
      <td>${escapeHtml(item.time_slot)}</td>
      <td>${escapeHtml(item.package_name)}</td>
      <td>${escapeHtml(item.customer_name)}</td>
      <td>${escapeHtml(item.phone)}</td>
      <td>${escapeHtml(item.pax)}</td>
      <td><span class="badge ${item.status === "CONFIRMED" ? "badge-confirmed" : "badge-pending"}">${escapeHtml(item.status)}</span></td>
      <td>
        ${item.status !== "CONFIRMED" ? `<button type="button" class="btn btn-primary btn-sm confirm-action" data-id="${escapeHtml(item.id)}">Confirm</button>` : ""}
        <button type="button" class="btn btn-danger cancel-action" data-id="${escapeHtml(item.id)}">Cancel</button>
      </td>
    </tr>
  `).join("");

  document.querySelectorAll(".confirm-action").forEach(button => {
    button.addEventListener("click", () => confirmBooking(button.dataset.id));
  });
  document.querySelectorAll(".cancel-action").forEach(button => {
    button.addEventListener("click", () => cancelBooking(button.dataset.id));
  });
}

function confirmBooking(id) {
  const booking = bookings.find(item => item.id === id);
  if (!booking) return;
  booking.status = "CONFIRMED";
  saveBookings();
  renderStats();
  renderTable();
}

function cancelBooking(id) {
  const booking = bookings.find(item => item.id === id);
  if (!booking) return;
  if (!confirm(`Cancel ${id} and reopen ${booking.booking_date} at ${booking.time_slot}?`)) return;

  bookings = bookings.filter(item => item.id !== id);
  saveBookings();
  renderStats();
  renderTable();
}

function renderAdminSlots(date) {
  const container = document.getElementById("admin-slots-container");
  selectedAdminTime = "";
  if (!date) {
    container.innerHTML = `<p class="hint">Choose a date to see available times.</p>`;
    return;
  }

  const bookedTimes = bookings
    .filter(item => item.booking_date === date)
    .map(item => item.time_slot);
  container.innerHTML = TIME_SLOTS.map(time => {
    const isBooked = bookedTimes.includes(time);
    return `<button type="button" class="slot-btn ${isBooked ? "booked" : ""}" ${isBooked ? "disabled" : ""} data-time="${time}">${time}</button>`;
  }).join("");

  container.querySelectorAll(".slot-btn:not(.booked)").forEach(button => {
    button.addEventListener("click", () => {
      container.querySelectorAll(".slot-btn").forEach(slot => slot.classList.remove("selected"));
      button.classList.add("selected");
      selectedAdminTime = button.dataset.time;
    });
  });
}

function showAdminBookingError(message) {
  const error = document.getElementById("admin-booking-error");
  error.textContent = message;
  error.classList.remove("hidden");
}

function createReferenceId() {
  let id;
  do {
    id = `RY-${Math.floor(1000 + Math.random() * 9000)}`;
  } while (bookings.some(item => item.id === id));
  return id;
}

function closeAdminBookingForm() {
  document.getElementById("add-booking-panel").classList.add("hidden");
  document.getElementById("admin-booking-form").reset();
  document.getElementById("admin-booking-error").classList.add("hidden");
  document.getElementById("admin-booking-date").value = "";
  document.getElementById("admin-customer-pax").max = String(PACKAGE_LIMITS["Setup 1"]);
  renderAdminSlots("");
}

document.getElementById("login-form").addEventListener("submit", event => {
  event.preventDefault();
  const input = document.getElementById("admin-pass");
  const error = document.getElementById("login-error");

  if (input.value !== DEMO_PASSWORD) {
    error.textContent = "Wrong password. (Demo: raya2027)";
    error.classList.remove("hidden");
    input.select();
    return;
  }

  error.classList.add("hidden");
  document.getElementById("login-box").classList.add("hidden");
  document.getElementById("dashboard").classList.remove("hidden");
  loadBookings();
  renderStats();
  renderTable();
});

document.getElementById("filter-date").addEventListener("change", renderTable);
document.getElementById("search-bookings").addEventListener("input", renderTable);
document.getElementById("clear-filter").addEventListener("click", () => {
  document.getElementById("filter-date").value = "";
  document.getElementById("search-bookings").value = "";
  renderTable();
});

document.getElementById("toggle-add-booking").addEventListener("click", () => {
  const panel = document.getElementById("add-booking-panel");
  panel.classList.toggle("hidden");
  if (!panel.classList.contains("hidden")) {
    document.getElementById("admin-booking-date").focus();
    panel.scrollIntoView({ behavior: "smooth", block: "start" });
  }
});

document.getElementById("close-add-booking").addEventListener("click", closeAdminBookingForm);
document.getElementById("admin-booking-date").addEventListener("change", event => {
  renderAdminSlots(event.target.value);
});
document.getElementById("admin-package").addEventListener("change", event => {
  const paxInput = document.getElementById("admin-customer-pax");
  const maxPax = PACKAGE_LIMITS[event.target.value];
  paxInput.max = String(maxPax);
  if (Number(paxInput.value) > maxPax) paxInput.value = String(maxPax);
});

document.getElementById("admin-booking-form").addEventListener("submit", event => {
  event.preventDefault();
  const error = document.getElementById("admin-booking-error");
  error.classList.add("hidden");

  const packageName = document.getElementById("admin-package").value;
  const bookingDate = document.getElementById("admin-booking-date").value;
  const customerName = document.getElementById("admin-customer-name").value.trim();
  const phone = document.getElementById("admin-customer-phone").value.trim();
  const pax = Number(document.getElementById("admin-customer-pax").value);
  const maxPax = PACKAGE_LIMITS[packageName];

  if (!bookingDate || !selectedAdminTime) {
    showAdminBookingError("Choose a date and an available time slot.");
    return;
  }
  if (bookingDate < "2027-03-10" || bookingDate > "2027-04-10") {
    showAdminBookingError("Choose a date within the Raya booking window.");
    return;
  }
  if (customerName.length < 2) {
    showAdminBookingError("Enter the customer's full name.");
    return;
  }
  if (!/^01\d{7,9}$/.test(phone)) {
    showAdminBookingError("Enter a valid Malaysian phone number.");
    return;
  }
  if (!Number.isInteger(pax) || pax < 1 || pax > maxPax) {
    showAdminBookingError(`Enter between 1 and ${maxPax} pax for ${packageName}.`);
    return;
  }
  if (bookings.some(item =>
    item.booking_date === bookingDate && item.time_slot === selectedAdminTime
  )) {
    showAdminBookingError("That slot is already booked. Please choose another time.");
    renderAdminSlots(bookingDate);
    return;
  }

  const booking = {
    id: createReferenceId(),
    booking_date: bookingDate,
    time_slot: selectedAdminTime,
    package_name: packageName,
    customer_name: customerName,
    phone,
    pax,
    status: document.getElementById("admin-booking-status").value,
    notes: document.getElementById("admin-booking-notes").value.trim()
  };
  const updatedBookings = [...bookings, booking];

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedBookings));
  } catch {
    showAdminBookingError("Could not save the booking in this browser. Check available storage and try again.");
    return;
  }

  bookings = updatedBookings;
  renderStats();
  closeAdminBookingForm();
  document.getElementById("filter-date").value = "";
  document.getElementById("search-bookings").value = "";
  renderTable();
});

document.getElementById("export-csv").addEventListener("click", () => {
  const headers = ["Ref ID", "Date", "Time", "Package", "Name", "Phone", "Pax", "Status", "Notes"];
  const lines = [headers.map(csvValue).join(",")].concat(
    bookings.map(item => [
      item.id,
      item.booking_date,
      item.time_slot,
      item.package_name,
      item.customer_name,
      item.phone,
      item.pax,
      item.status,
      item.notes
    ].map(csvValue).join(","))
  );

  const blob = new Blob([lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "raya-bookings-report.csv";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
});

window.addEventListener("storage", event => {
  if (event.key === STORAGE_KEY) {
    loadBookings();
    renderStats();
    renderTable();
    const date = document.getElementById("admin-booking-date").value;
    if (date) renderAdminSlots(date);
  }
});
