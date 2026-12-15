/* ==========================================================================
   Hotel Jetty Grand — Interactive Concierge, Room Booking Modal & WhatsApp
   Phone / WhatsApp: +91 93811 06960
   ========================================================================== */

const HOTEL_PHONE_RAW = "919381106960";
const HOTEL_DISPLAY_PHONE = "+91 93811 06960";

function openWhatsAppWithMessage(message) {
  const encoded = encodeURIComponent(message);
  window.open(`https://wa.me/${HOTEL_PHONE_RAW}?text=${encoded}`, "_blank", "noopener,noreferrer");
}

function getDefaultDates() {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const fmt = (d) => d.toISOString().split("T")[0];
  return { checkin: fmt(today), checkout: fmt(tomorrow) };
}

document.addEventListener("DOMContentLoaded", () => {
  // 1. Sticky header scroll shadow
  const header = document.querySelector(".site-header");
  if (header) {
    window.addEventListener("scroll", () => {
      header.classList.toggle("scrolled", window.scrollY > 20);
    });
  }

  // 2. Mobile navigation toggle
  const mobileToggle = document.getElementById("mobileToggle");
  const navLinks = document.getElementById("navLinks");
  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
  }

  // 3. Default dates for Booking Inquiry Bar
  const { checkin, checkout } = getDefaultDates();
  const checkinInput = document.getElementById("checkinDate");
  const checkoutInput = document.getElementById("checkoutDate");
  if (checkinInput && checkoutInput) {
    checkinInput.value = checkin;
    checkoutInput.value = checkout;
  }

  // 4. Booking Bar -> Opens Room Booking Modal prefilled with selected dates & room
  const bookingForm = document.getElementById("bookingBarForm");
  if (bookingForm) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      openBookingModal({
        room: document.getElementById("roomSelect")?.value || "Deluxe Room",
        checkin: document.getElementById("checkinDate")?.value || checkin,
        checkout: document.getElementById("checkoutDate")?.value || checkout,
        guests: document.getElementById("guestsSelect")?.value || "2 Adults"
      });
    });
  }

  // 5. "Book Now" buttons -> Open Room Booking Modal
  document.querySelectorAll("[data-book-room]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const roomName = btn.getAttribute("data-book-room") || "Presidential Suite";
      openBookingModal({ room: roomName });
    });
  });

  // 6. Direct WhatsApp inquiry buttons (Dining / Events / General)
  document.querySelectorAll("[data-wa-inquiry]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const topic = btn.getAttribute("data-wa-inquiry");
      openWhatsAppWithMessage(
        `Hello Hotel Jetty Grand Rajahmundry, I would like to inquire about: ${topic}. Please assist.`
      );
    });
  });

  // 7. Contact Page Inquiry Form -> WhatsApp
  const contactForm = document.getElementById("contactInquiryForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("contactName")?.value.trim() || "Guest";
      const phone = document.getElementById("contactPhone")?.value.trim() || "";
      const subject = document.getElementById("contactSubject")?.value || "General Inquiry";
      const message = document.getElementById("contactMessage")?.value.trim() || "";

      const fullMsg =
        `Hello Hotel Jetty Grand Rajahmundry,\n` +
        `Name: ${name}\n` +
        `Phone: ${phone}\n` +
        `Inquiry: ${subject}\n` +
        `Message: ${message}`;
      openWhatsAppWithMessage(fullMsg);
    });
  }

  // 8. Footer Guest Dispatches Newsletter Form
  document.querySelectorAll(".footer-newsletter-form").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = form.querySelector("input[type='email']");
      const msgEl = form.parentElement.querySelector(".footer-newsletter-msg");
      if (input && input.value.trim()) {
        if (msgEl) {
          msgEl.textContent = `Thank you! Seasonal offers will be sent to ${input.value.trim()}.`;
        }
        input.value = "";
      }
    });
  });

  // 9. Inject Room Booking Modal & Floating WhatsApp Concierge Widget
  injectBookingModal();
  injectWhatsAppWidget();
});

function injectBookingModal() {
  if (document.getElementById("roomBookingModalBackdrop")) return;
  const { checkin, checkout } = getDefaultDates();

  const backdrop = document.createElement("div");
  backdrop.id = "roomBookingModalBackdrop";
  backdrop.className = "booking-modal-backdrop";
  backdrop.setAttribute("aria-hidden", "true");
  backdrop.innerHTML = `
    <div class="booking-modal" role="dialog" aria-modal="true" aria-labelledby="bookingModalTitle">
      <div class="booking-modal-header">
        <div>
          <div class="booking-modal-title" id="bookingModalTitle">Room Reservation</div>
          <div class="booking-modal-sub">Hotel Jetty Grand, Rajahmundry &bull; Direct Desk: ${HOTEL_DISPLAY_PHONE}</div>
        </div>
        <button type="button" class="booking-modal-close" id="bookingModalClose" aria-label="Close booking form">&times;</button>
      </div>
      <div class="booking-modal-body" id="bookingModalBody">
        <form id="modalRoomBookingForm">
          <div class="booking-modal-grid">
            <div class="booking-field booking-modal-full">
              <label for="modalRoomType">Room Category *</label>
              <select id="modalRoomType" required>
                <option value="Presidential Suite">Presidential Suite</option>
                <option value="Semi Suite">Semi Suite</option>
                <option value="Luxury Room">Luxury Room</option>
                <option value="Deluxe Room (Double)">Deluxe Room (Double)</option>
                <option value="Deluxe Room (Twin)">Deluxe Room (Twin)</option>
              </select>
            </div>
            <div class="booking-field">
              <label for="modalCheckin">Check-In Date *</label>
              <input type="date" id="modalCheckin" value="${checkin}" required />
            </div>
            <div class="booking-field">
              <label for="modalCheckout">Check-Out Date *</label>
              <input type="date" id="modalCheckout" value="${checkout}" required />
            </div>
            <div class="booking-field">
              <label for="modalGuests">Guests *</label>
              <select id="modalGuests" required>
                <option value="1 Adult">1 Adult</option>
                <option value="2 Adults" selected>2 Adults</option>
                <option value="2 Adults, 1 Child">2 Adults, 1 Child</option>
                <option value="3 Adults">3 Adults</option>
                <option value="Family / Group">Family / Group</option>
              </select>
            </div>
            <div class="booking-field">
              <label for="modalNumRooms">Number of Rooms *</label>
              <select id="modalNumRooms" required>
                <option value="1 Room" selected>1 Room</option>
                <option value="2 Rooms">2 Rooms</option>
                <option value="3 Rooms">3 Rooms</option>
                <option value="4+ Rooms">4+ Rooms</option>
              </select>
            </div>
            <div class="booking-field">
              <label for="modalGuestName">Full Name *</label>
              <input type="text" id="modalGuestName" placeholder="Enter your full name" required />
            </div>
            <div class="booking-field">
              <label for="modalGuestPhone">Mobile Number *</label>
              <input type="tel" id="modalGuestPhone" placeholder="+91 9XXXXXXXXX" required />
            </div>
            <div class="booking-field booking-modal-full">
              <label for="modalGuestEmail">Email Address</label>
              <input type="email" id="modalGuestEmail" placeholder="you@example.com" />
            </div>
            <div class="booking-field booking-modal-full">
              <label for="modalSpecialRequests">Special Requests (Optional)</label>
              <textarea id="modalSpecialRequests" class="wa-textarea" style="min-height:68px; margin-bottom:0;" placeholder="Early check-in, airport/railway station pickup, extra bed, etc."></textarea>
            </div>
          </div>
          <div style="margin-top:22px; display:flex; gap:12px; flex-wrap:wrap;">
            <button type="submit" class="btn btn-gold" style="flex:1;">Confirm Booking Request</button>
          </div>
        </form>

        <div id="bookingConfirmationView" class="booking-confirmation" style="display:none;">
          <div class="booking-confirmation-badge">&#10003;</div>
          <h3 style="font-family:var(--font-serif); font-size:1.9rem; color:var(--obsidian);">Booking Request Received</h3>
          <p style="color:var(--muted); font-size:0.92rem; margin-top:6px;">
            Our reservations desk will confirm your stay shortly. Reference: <strong id="bookingRefCode"></strong>
          </p>
          <div class="booking-summary-box" id="bookingSummaryDetails"></div>
          <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center;">
            <button type="button" id="sendBookingToWhatsApp" class="btn btn-whatsapp">Send Confirmation on WhatsApp</button>
            <button type="button" id="bookingDoneClose" class="btn btn-outline-dark">Done</button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(backdrop);

  const closeModal = () => {
    backdrop.classList.remove("open");
    backdrop.setAttribute("aria-hidden", "true");
  };

  document.getElementById("bookingModalClose").addEventListener("click", closeModal);
  document.getElementById("bookingDoneClose").addEventListener("click", closeModal);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeModal();
  });

  let lastBookingMessage = "";
  document.getElementById("modalRoomBookingForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const room = document.getElementById("modalRoomType").value;
    const checkinVal = document.getElementById("modalCheckin").value;
    const checkoutVal = document.getElementById("modalCheckout").value;
    const guestsVal = document.getElementById("modalGuests").value;
    const numRooms = document.getElementById("modalNumRooms").value;
    const name = document.getElementById("modalGuestName").value.trim();
    const phone = document.getElementById("modalGuestPhone").value.trim();
    const email = document.getElementById("modalGuestEmail").value.trim() || "Not provided";
    const notes = document.getElementById("modalSpecialRequests").value.trim() || "None";
    const ref = "JG-" + Math.floor(100000 + Math.random() * 900000);

    document.getElementById("bookingRefCode").textContent = ref;
    document.getElementById("bookingSummaryDetails").innerHTML = `
      <strong>Guest:</strong> ${name} (${phone})<br/>
      <strong>Room:</strong> ${room} &bull; ${numRooms}<br/>
      <strong>Dates:</strong> ${checkinVal} to ${checkoutVal}<br/>
      <strong>Guests:</strong> ${guestsVal}<br/>
      <strong>Special Requests:</strong> ${notes}
    `;

    lastBookingMessage =
      `Hello Hotel Jetty Grand Rajahmundry,\n` +
      `Booking Request (${ref}):\n` +
      `• Guest: ${name}\n` +
      `• Phone: ${phone}\n` +
      `• Email: ${email}\n` +
      `• Room: ${room} (${numRooms})\n` +
      `• Check-in: ${checkinVal}\n` +
      `• Check-out: ${checkoutVal}\n` +
      `• Guests: ${guestsVal}\n` +
      `• Requests: ${notes}`;

    document.getElementById("modalRoomBookingForm").style.display = "none";
    document.getElementById("bookingConfirmationView").style.display = "block";
  });

  document.getElementById("sendBookingToWhatsApp").addEventListener("click", () => {
    if (lastBookingMessage) openWhatsAppWithMessage(lastBookingMessage);
  });
}

function openBookingModal(opts = {}) {
  const backdrop = document.getElementById("roomBookingModalBackdrop");
  if (!backdrop) return;

  // Reset to form view
  document.getElementById("modalRoomBookingForm").style.display = "block";
  document.getElementById("bookingConfirmationView").style.display = "none";

  const roomSelect = document.getElementById("modalRoomType");
  if (opts.room && roomSelect) {
    const match = Array.from(roomSelect.options).find((o) =>
      o.value.toLowerCase().includes(opts.room.toLowerCase())
    );
    if (match) roomSelect.value = match.value;
  }
  if (opts.checkin) document.getElementById("modalCheckin").value = opts.checkin;
  if (opts.checkout) document.getElementById("modalCheckout").value = opts.checkout;
  if (opts.guests) {
    const gSelect = document.getElementById("modalGuests");
    const gMatch = Array.from(gSelect.options).find((o) => o.value === opts.guests);
    if (gMatch) gSelect.value = gMatch.value;
  }

  backdrop.classList.add("open");
  backdrop.setAttribute("aria-hidden", "false");
}

function injectWhatsAppWidget() {
  if (document.getElementById("waConciergeWidget")) return;

  const widget = document.createElement("div");
  widget.id = "waConciergeWidget";
  widget.className = "wa-widget";
  widget.innerHTML = `
    <div class="wa-drawer" id="waDrawer" aria-hidden="true">
      <div class="wa-drawer-header">
        <div>
          <div class="wa-drawer-title">Jetty Grand Concierge</div>
          <div class="wa-drawer-status">● Online on WhatsApp • ${HOTEL_DISPLAY_PHONE}</div>
        </div>
        <button class="wa-close" id="waCloseBtn" aria-label="Close chat">&times;</button>
      </div>
      <div class="wa-drawer-body">
        <div class="wa-greeting">
          Namaste! Welcome to <strong>Hotel Jetty Grand, Rajahmundry</strong>. How may our concierge assist you today?
        </div>
        <div class="wa-quick-label">Quick Inquiries</div>
        <div class="wa-quick-topics">
          <button type="button" class="wa-topic-btn" data-topic="I'd like to book a room at Hotel Jetty Grand.">Room Booking</button>
          <button type="button" class="wa-topic-btn" data-topic="Please share banquet hall & event package details.">Banquet &amp; Events</button>
          <button type="button" class="wa-topic-btn" data-topic="I'd like to reserve a table at your multi-cuisine restaurant.">Table Reservation</button>
          <button type="button" class="wa-topic-btn" data-topic="I need Rajahmundry Airport / Railway Station pickup assistance.">Station / Airport Pickup</button>
        </div>
        <textarea id="waCustomMsg" class="wa-textarea" placeholder="Type your message for our front desk..."></textarea>
        <button type="button" id="waSendBtn" class="btn btn-whatsapp" style="width:100%;">
          Start WhatsApp Chat
        </button>
      </div>
    </div>
    <button type="button" class="wa-fab" id="waFabBtn" aria-label="Open WhatsApp Concierge">
      <span class="wa-fab-icon">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20.52 3.48A11.86 11.86 0 0012.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.59 5.96L0 24l6.28-1.65a11.87 11.87 0 005.78 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.47-8.42zm-8.46 18.32h-.01a9.86 9.86 0 01-5.03-1.38l-.36-.21-3.73.98 1-3.64-.24-.37a9.85 9.85 0 01-1.51-5.26c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 012.89 6.99c0 5.45-4.44 9.88-9.9 9.88zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.06 2.87 1.21 3.07.15.2 2.09 3.19 5.06 4.47.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z"/>
        </svg>
      </span>
      <span class="wa-fab-label">WhatsApp Concierge</span>
    </button>
  `;

  document.body.appendChild(widget);

  const fabBtn = document.getElementById("waFabBtn");
  const drawer = document.getElementById("waDrawer");
  const closeBtn = document.getElementById("waCloseBtn");
  const customMsg = document.getElementById("waCustomMsg");
  const sendBtn = document.getElementById("waSendBtn");

  fabBtn.addEventListener("click", () => {
    const isOpen = drawer.classList.toggle("open");
    drawer.setAttribute("aria-hidden", String(!isOpen));
  });

  closeBtn.addEventListener("click", () => {
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
  });

  widget.querySelectorAll(".wa-topic-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      customMsg.value = btn.getAttribute("data-topic") || "";
      customMsg.focus();
    });
  });

  sendBtn.addEventListener("click", () => {
    const text =
      customMsg.value.trim() ||
      "Hello Hotel Jetty Grand Rajahmundry, I would like assistance with a reservation.";
    openWhatsAppWithMessage(text);
  });
}
