const STUDIO_WHATSAPP = "60123456789";
const STORAGE_KEY = "raya_preview_bookings";
const RAYA_START = new Date(2027, 2, 10);
const RAYA_END = new Date(2027, 3, 10);

const PACKAGES = [
  { id: "Setup 1", name: "Setup 1: Klasik Kampung", price: "RM120", maxPax: 6, meta: "30 mins • Max 6 pax • All softcopies" },
  { id: "Setup 2", name: "Setup 2: Minimalist Moden", price: "RM150", maxPax: 8, meta: "30 mins • Max 8 pax • All softcopies" },
  { id: "Setup 3", name: "Setup 3: Family Grand", price: "RM180", maxPax: 12, meta: "45 mins • Max 12 pax • Softcopies + 2 prints" }
];

const TIME_SLOTS = [
  "10:00 AM", "10:45 AM", "11:30 AM",
  "01:30 PM", "02:15 PM", "03:00 PM",
  "04:00 PM", "04:45 PM"
];

const DEMO_BOOKINGS = [
  { id: "RY-1021", booking_date: "2027-03-10", time_slot: "10:00 AM", package_name: "Setup 1", customer_name: "Aina Sofea", phone: "0123456789", pax: 5, status: "CONFIRMED", notes: "" },
  { id: "RY-1022", booking_date: "2027-03-10", time_slot: "10:45 AM", package_name: "Setup 2", customer_name: "Hakim Rahman", phone: "0198765432", pax: 6, status: "PENDING", notes: "Need baby chair" },
  { id: "RY-1023", booking_date: "2027-03-12", time_slot: "11:30 AM", package_name: "Setup 3", customer_name: "Nadia Aziz", phone: "0172233445", pax: 10, status: "CONFIRMED", notes: "Family of 10" },
  { id: "RY-1024", booking_date: "2027-03-13", time_slot: "02:15 PM", package_name: "Setup 1", customer_name: "Faris Daniel", phone: "0139988776", pax: 4, status: "PENDING", notes: "" },
  ...TIME_SLOTS.map(timeSlot => ({
    id: `RY-DEMO-${TIME_SLOTS.indexOf(timeSlot)}`,
    booking_date: "2027-03-11",
    time_slot: timeSlot,
    package_name: "Setup 1",
    customer_name: "Demo Booking",
    phone: "0120000000",
    pax: 1,
    status: "CONFIRMED",
    notes: ""
  }))
];

let selectedPackage = PACKAGES[0].id;
let selectedDate = "";
let selectedTime = "";
let visibleMonth = new Date(2027, 2, 1);

function getBookings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : DEMO_BOOKINGS;
  } catch {
    return DEMO_BOOKINGS;
  }
}

function saveBookings(bookings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

function initializeBookings() {
  if (localStorage.getItem(STORAGE_KEY) === null) {
    saveBookings(DEMO_BOOKINGS);
  }
}

function dateKey(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function getTakenSlots(date) {
  return getBookings()
    .filter(booking => booking.booking_date === date)
    .map(booking => booking.time_slot);
}

function renderPackages() {
  const container = document.getElementById("packages-container");
  const selected = PACKAGES.find(pkg => pkg.id === selectedPackage);
  const paxInput = document.getElementById("customer-pax");
  paxInput.max = String(selected.maxPax);
  if (Number(paxInput.value) > selected.maxPax) {
    paxInput.value = String(selected.maxPax);
  }

  container.innerHTML = PACKAGES.map(pkg => `
    <div class="pkg-card ${pkg.id === selectedPackage ? "selected" : ""}" data-id="${pkg.id}" role="button" tabindex="0" aria-pressed="${pkg.id === selectedPackage}">
      <div class="pkg-thumb">${pkg.id}</div>
      <div class="pkg-body">
        <h3>${pkg.name}</h3>
        <div class="pkg-price">${pkg.price}</div>
        <div class="pkg-meta">${pkg.meta}</div>
      </div>
    </div>
  `).join("");

  container.querySelectorAll(".pkg-card").forEach(card => {
    const choosePackage = () => {
      selectedPackage = card.dataset.id;
      const pkg = PACKAGES.find(item => item.id === selectedPackage);
      const paxInput = document.getElementById("customer-pax");
      paxInput.max = String(pkg.maxPax);
      if (Number(paxInput.value) > pkg.maxPax) paxInput.value = String(pkg.maxPax);
      renderPackages();
    };
    card.addEventListener("click", choosePackage);
    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        choosePackage();
      }
    });
  });
}

function renderDates() {
  const grid = document.getElementById("calendar-grid");
  const monthLabel = document.getElementById("calendar-month");
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  monthLabel.textContent = visibleMonth.toLocaleString("en-MY", { month: "long", year: "numeric" });

  const prevButton = document.getElementById("prev-month");
  const nextButton = document.getElementById("next-month");
  prevButton.disabled = visibleMonth <= new Date(RAYA_START.getFullYear(), RAYA_START.getMonth(), 1);
  nextButton.disabled = visibleMonth >= new Date(RAYA_END.getFullYear(), RAYA_END.getMonth(), 1);

  let html = "";
  for (let i = 0; i < firstDay; i++) {
    html += `<div class="cal-day empty"></div>`;
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const dateString = dateKey(year, month, day);

    if (date < RAYA_START || date > RAYA_END) {
      html += `<button type="button" class="cal-day unavailable" disabled aria-label="${dateString}, outside Raya booking window"><span class="day-num">${day}</span></button>`;
      continue;
    }

    const taken = getTakenSlots(dateString);
    const openCount = TIME_SLOTS.filter(time => !taken.includes(time)).length;
    if (openCount === 0) {
      html += `<button type="button" class="cal-day full" disabled aria-label="${dateString}, fully booked"><span class="day-num">${day}</span><span class="day-status">FULL</span></button>`;
    } else {
      const selected = selectedDate === dateString ? "selected" : "";
      html += `<button type="button" class="cal-day ${selected}" data-date="${dateString}" aria-label="${dateString}, ${openCount} slots left"><span class="day-num">${day}</span><span class="day-status">${openCount} left</span></button>`;
    }
  }

  grid.innerHTML = html;
  grid.querySelectorAll(".cal-day[data-date]").forEach(button => {
    button.addEventListener("click", () => {
      selectedDate = button.dataset.date;
      document.getElementById("booking-date").value = selectedDate;
      renderDates();
      renderSlots(selectedDate);
    });
  });
}

function formatSelectedDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-MY", {
    weekday: "short", day: "numeric", month: "long", year: "numeric"
  });
}

function renderSlots(date) {
  const container = document.getElementById("slots-container");
  const dateLabel = document.getElementById("selected-date-label");
  selectedTime = "";

  if (!date) {
    dateLabel.textContent = "Select a date";
    container.innerHTML = `<p class="hint">Pick a date on the calendar first to see open slots.</p>`;
    return;
  }

  dateLabel.textContent = formatSelectedDate(date);
  const taken = getTakenSlots(date);
  container.innerHTML = TIME_SLOTS.map(time => {
    const isBooked = taken.includes(time);
    return `<button type="button" class="slot-btn ${isBooked ? "booked" : ""}" ${isBooked ? "disabled" : ""} data-time="${time}" aria-label="${time}${isBooked ? ", unavailable" : ""}">${time}</button>`;
  }).join("");

  container.querySelectorAll(".slot-btn:not(.booked)").forEach(button => {
    button.addEventListener("click", () => {
      container.querySelectorAll(".slot-btn").forEach(item => item.classList.remove("selected"));
      button.classList.add("selected");
      selectedTime = button.dataset.time;
    });
  });
}

function showError(message) {
  const error = document.getElementById("form-error");
  error.textContent = message;
  error.classList.remove("hidden");
}

document.getElementById("prev-month").addEventListener("click", () => {
  visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1);
  renderDates();
});

document.getElementById("next-month").addEventListener("click", () => {
  visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1);
  renderDates();
});

document.getElementById("booking-form").addEventListener("submit", event => {
  event.preventDefault();
  const error = document.getElementById("form-error");
  error.classList.add("hidden");

  if (!selectedDate || !selectedTime) {
    showError("Please select a date and an available time slot.");
    return;
  }

  const name = document.getElementById("customer-name").value.trim();
  const phone = document.getElementById("customer-phone").value.trim();
  const pax = Number(document.getElementById("customer-pax").value);
  const notes = document.getElementById("customer-notes").value.trim();
  const pkg = PACKAGES.find(item => item.id === selectedPackage);

  if (name.length < 2) {
    showError("Please enter your full name.");
    return;
  }
  if (!/^01\d{7,9}$/.test(phone)) {
    showError("Please enter a valid Malaysian phone number.");
    return;
  }
  if (!Number.isInteger(pax) || pax < 1 || pax > pkg.maxPax) {
    showError(`Please enter between 1 and ${pkg.maxPax} pax for ${selectedPackage}.`);
    return;
  }

  const bookings = getBookings();
  if (bookings.some(booking =>
    booking.booking_date === selectedDate && booking.time_slot === selectedTime
  )) {
    showError("That time slot was just booked. Please choose another slot.");
    renderDates();
    renderSlots(selectedDate);
    return;
  }

  const refId = `RY-${Math.floor(1000 + Math.random() * 9000)}`;
  const booking = {
    id: refId,
    booking_date: selectedDate,
    time_slot: selectedTime,
    package_name: selectedPackage,
    customer_name: name,
    phone,
    pax,
    status: "PENDING",
    notes
  };
  bookings.push(booking);
  saveBookings(bookings);

  const message = [
    "Hi! I have reserved a Raya studio slot:",
    "",
    `Ref ID: ${refId}`,
    `Package: ${selectedPackage}`,
    `Date: ${selectedDate}`,
    `Time: ${selectedTime}`,
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Pax: ${pax}`,
    notes ? `Notes: ${notes}` : "",
    "",
    "I would like to confirm and make payment."
  ].filter(Boolean).join("\n");

  document.getElementById("ref-id").textContent = refId;
  document.getElementById("ref-summary").textContent =
    `${selectedPackage} • ${formatSelectedDate(selectedDate)} at ${selectedTime}`;
  document.getElementById("wa-link").href =
    `https://wa.me/${STUDIO_WHATSAPP}?text=${encodeURIComponent(message)}`;
  document.getElementById("confirmation-box").classList.remove("hidden");

  document.getElementById("booking-form").reset();
  document.getElementById("customer-pax").value = "4";
  renderDates();
  renderSlots(selectedDate);
  document.getElementById("confirmation-box").scrollIntoView({ behavior: "smooth", block: "center" });
});

document.getElementById("book-another").addEventListener("click", () => {
  document.getElementById("confirmation-box").classList.add("hidden");
  selectedDate = "";
  selectedTime = "";
  document.getElementById("booking-date").value = "";
  renderDates();
  renderSlots("");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

window.addEventListener("storage", event => {
  if (event.key === STORAGE_KEY) {
    renderDates();
    if (selectedDate) renderSlots(selectedDate);
  }
});

initializeBookings();
renderPackages();
renderDates();
