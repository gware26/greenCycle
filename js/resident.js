/* Resident dashboard: personal schedule, pickup requests and issue reports. */
(function () {
  "use strict";

  const app = window.GreenCycle;
  const UI = app.UI;
  const Store = app.Store;
  const TODAY = app.TODAY;
  const PAGES = ["dashboard", "my-schedule", "my-requests", "report-issue", "notifications", "profile"];
  const calendarMonth = new Date(2026, 10, 1);

  function currentPage() {
    const page = String(location.hash || "").replace(/^#\/?/, "");
    return PAGES.indexOf(page) !== -1 ? page : "dashboard";
  }

  function renderPage(page) {
    const content = document.getElementById("page-content");

    if (page === "notifications" || page === "profile") {
      content.innerHTML = app.Auth.renderAccountPage(page);
      app.Auth.bindAccountPage(page);
    } else {
      content.innerHTML = render(page);
      bind(page);
    }

    app.Auth.bindNavigation(content);
    document.getElementById("sidebar").classList.remove("open");
  }

  function render(page) {
    switch (page) {
      case "dashboard": return renderDashboard();
      case "my-schedule": return renderMySchedule();
      case "my-requests": return renderMyRequests();
      case "report-issue": return renderReportIssue();
      default: return "";
    }
  }

  function bind(page) {
    if (page === "dashboard" || page === "my-requests") {
      bindRequestAction();
    }
    if (page === "report-issue") {
      bindIssueForm();
    }
    if (page === "my-schedule") {
      bindCalendar();
    }
  }

  function renderDashboard() {
    const zone = Store.getZoneFor(Store.getCurrentUser());
    const next = Store.getRecords().schedules.find(function (schedule) {
      return schedule.zone === zone && schedule.date >= TODAY && schedule.status === "Scheduled";
    });
    const requests = Store.getUserRequests();
    const unreadCount = Store.getNotificationsFor().filter(function (notification) {
      return !notification.read;
    }).length;
    const greeting = "Welcome back, " + UI.escapeHtml(Store.getFirstName()) + " 👋";

    return `
      ${UI.pageHeading("RESIDENT PORTAL", greeting, "Your neighborhood at a glance. Stay informed and help keep " + UI.escapeHtml(zone) + " clean.", UI.actionButton("Request a pickup", "request-modal", "primary", "plus"))}

      <div class="welcome-banner">
        <div>
          <span class="banner-tag">YOUR NEIGHBORHOOD · ${UI.escapeHtml(zone.toUpperCase())}</span>
          <h2>A cleaner community<br>starts with you.</h2>
          <p>Know your collection day, sort your waste, and keep your street clean.</p>
          <button class="btn banner-btn" data-page="my-schedule">View my schedule ${UI.icon("calendar")}</button>
        </div>
        <div class="banner-art">
          <div class="sun"></div>
          <div class="hill hill-one"></div>
          <div class="hill hill-two"></div>
          <div class="banner-bin">♻</div>
        </div>
      </div>

      <div class="stat-grid resident-stats">
        ${UI.statCard("Next collection", next ? UI.formatDate(next.date) : "Not scheduled", next ? next.time : "Check your area", "calendar")}
        ${UI.statCard("Open requests", requests.filter(function (request) { return request.status !== "Completed"; }).length, "Requests being processed", "clipboard")}
        ${UI.statCard("Notifications", unreadCount, "Unread updates", "bell")}
      </div>

      <div class="content-grid">
        <section class="panel panel-wide">
          <div class="panel-head">
            <div><h2>Your next collection</h2><p>Upcoming service for ${UI.escapeHtml(zone)}</p></div>
            <button class="text-link" data-page="my-schedule">Full calendar →</button>
          </div>
          ${renderNextCollection(next, zone)}
        </section>

        <section class="panel">
          <div class="panel-head">
            <div><h2>Waste sorting tip</h2><p>A little separation goes a long way</p></div>
            <span class="tip-emoji">🌱</span>
          </div>
          <div class="tip-card">
            <strong>Separate recyclables</strong>
            <p>Keep clean paper, plastic bottles and metal cans separate from food waste.</p>
            <span class="tip-label">THIS WEEK'S TIP</span>
          </div>
        </section>
      </div>

      <section class="panel">
        <div class="panel-head">
          <div><h2>Recent requests</h2><p>Track your submitted service requests</p></div>
          <button class="text-link" data-page="my-requests">View history →</button>
        </div>
        ${requestTable(requests)}
      </section>`;
  }

  function renderNextCollection(schedule, zone) {
    if (!schedule) {
      return "<p>No upcoming collection found.</p>";
    }

    const date = new Date(schedule.date + "T00:00:00");

    return `
      <div class="next-collection">
        <div class="date-tile">
          <strong>${date.getDate()}</strong>
          <span>${date.toLocaleDateString("en-US", {month: "short"})}</span>
        </div>
        <div class="next-details">
          <strong>${UI.escapeHtml(schedule.type)} collection</strong>
          <p>${UI.icon("map")} ${UI.escapeHtml(zone)} · ${UI.escapeHtml(schedule.time)}</p>
          <small>Make sure your waste is ready before collection begins.</small>
        </div>
        ${UI.statusBadge(schedule.status)}
      </div>`;
  }

  function renderMySchedule() {
    const zone = Store.getZoneFor(Store.getCurrentUser());
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = Array.from({length: firstDay}, function () {
      return '<div class="calendar-cell blank"></div>';
    });

    for (let day = 1; day <= daysInMonth; day++) {
      const date = year + "-" + String(month + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0");
      const hasCollection = Store.getRecords().schedules.some(function (schedule) {
        return schedule.zone === zone && schedule.date === date;
      });

      cells.push(`
        <button class="calendar-cell ${date === TODAY ? "today" : ""} ${hasCollection ? "has-event" : ""}" data-calendar-date="${date}">
          <span>${day}</span>${hasCollection ? "<i></i>" : ""}
        </button>`);
    }

    const monthName = calendarMonth.toLocaleDateString("en-US", {month: "long", year: "numeric"});
    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(function (day) {
      return `<span>${day}</span>`;
    }).join("");
    const upcoming = Store.getRecords().schedules.filter(function (schedule) {
      return schedule.zone === zone;
    }).map(function (schedule) {
      return `
        <tr>
          <td><strong>${UI.formatDate(schedule.date)}</strong></td>
          <td>${UI.escapeHtml(schedule.type)}</td>
          <td>${UI.escapeHtml(schedule.time)}</td>
          <td>${UI.statusBadge(schedule.status)}</td>
        </tr>`;
    });

    return `
      ${UI.pageHeading("YOUR SERVICE", "My collection schedule", "View collection days for your neighborhood, " + UI.escapeHtml(zone) + ".")}
      <section class="panel calendar-panel">
        <div class="calendar-head">
          <button class="icon-button" data-month="-1">‹</button>
          <h2>${monthName}</h2>
          <button class="icon-button" data-month="1">›</button>
        </div>
        <div class="calendar-grid weekday-row">${weekdays}</div>
        <div class="calendar-grid">${cells.join("")}</div>
        <div class="calendar-legend">
          <span><i></i> Collection day</span>
          <span><i class="legend-today"></i> Today</span>
        </div>
      </section>
      <section class="panel">
        <div class="panel-head">
          <div><h2>Upcoming collections in ${UI.escapeHtml(zone)}</h2><p>Keep your waste ready before the collection window.</p></div>
        </div>
        ${UI.dataTable(["DATE", "WASTE TYPE", "COLLECTION TIME", "STATUS"], upcoming)}
      </section>`;
  }

  function renderMyRequests() {
    const heading = UI.pageHeading(
      "SERVICE HISTORY",
      "My requests",
      "Track the pickup requests submitted by " + UI.escapeHtml(Store.getCurrentUser().name) + ".",
      UI.actionButton("New pickup request", "request-modal", "primary", "plus")
    );

    return `
      ${heading}
      <section class="panel no-pad">${requestTable(Store.getUserRequests())}</section>`;
  }

  function requestTable(requests) {
    const rows = requests.map(function (request) {
      return `
        <tr>
          <td>
            <strong>#${request.id}</strong>
            <small class="cell-sub">${UI.escapeHtml(request.type)}</small>
          </td>
          <td>${UI.formatDate(request.date)}</td>
          <td>${UI.escapeHtml(request.zone)}</td>
          <td>${UI.escapeHtml(request.details)}</td>
          <td>${UI.statusBadge(request.status)}</td>
        </tr>`;
    });

    return UI.dataTable(["REQUEST", "SUBMITTED", "ZONE", "DETAILS", "STATUS"], rows);
  }

  function renderReportIssue() {
    const zone = Store.getZoneFor(Store.getCurrentUser());
    const zones = Store.getRecords().zones.map(function (item) {
      return `<option ${item.name === zone ? "selected" : ""}>${UI.escapeHtml(item.name)}</option>`;
    }).join("");

    return `
      ${UI.pageHeading("RESIDENT SUPPORT", "Report an issue", "Tell the service team about a missed collection or neighborhood concern.")}
      <section class="panel form-panel">
        <form id="issue-form">
          <div class="form-grid">
            <label>Issue type
              <select name="type" required>
                <option>Missed collection</option>
                <option>Overflowing waste point</option>
                <option>Damaged waste bin</option>
                <option>Other</option>
              </select>
            </label>
            <label>Service zone<select name="zone">${zones}</select></label>
            <label class="span-2">Location / street<input name="location" required placeholder="e.g. ${UI.escapeHtml(zone)}, Woreda 03"></label>
            <label class="span-2">Describe the issue<textarea name="details" required rows="4" placeholder="Please provide a few details..."></textarea></label>
          </div>
          <button class="btn primary" type="submit">Submit report ${UI.icon("plus")}</button>
        </form>
      </section>`;
  }

  function bindRequestAction() {
    const button = document.querySelector('[data-action="request-modal"]');
    if (button) {
      button.addEventListener("click", openRequestForm);
    }
  }

  function openRequestForm() {
    const zone = Store.getZoneFor(Store.getCurrentUser());
    const zones = Store.getRecords().zones.map(function (item) {
      return `<option ${item.name === zone ? "selected" : ""}>${UI.escapeHtml(item.name)}</option>`;
    }).join("");

    UI.openModal("Request a pickup", `
      <form id="request-form">
        <label>Request type
          <select name="type">
            <option>Extra pickup</option>
            <option>Bulky waste</option>
            <option>Missed collection</option>
            <option>Recyclables pickup</option>
          </select>
        </label>
        <label>Service zone<select name="zone">${zones}</select></label>
        <label>Details<textarea name="details" rows="4" required placeholder="Describe what needs to be collected..."></textarea></label>
        <button class="btn primary full-btn">Submit pickup request</button>
      </form>`);

    document.getElementById("request-form").addEventListener("submit", handleRequestSubmit);
  }

  function handleRequestSubmit(event) {
    event.preventDefault();

    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    const ownerId = Store.getCurrentUser().id;

    Store.getRecords().requests.unshift(Object.assign({
      id: Date.now(),
      resident: Store.getCurrentUser().name,
      ownerId: ownerId,
      date: TODAY,
      status: "Pending"
    }, values));

    Store.addNotification("Request received", "Your " + values.type + " request for " + values.zone + " has been received.", ownerId);
    Store.saveRecords();
    UI.closeModal();
    renderPage("my-requests");
    UI.showToast("Saved successfully. Your demo data has been updated.");
  }

  function bindIssueForm() {
    document.getElementById("issue-form").addEventListener("submit", function (event) {
      event.preventDefault();

      const values = Object.fromEntries(new FormData(event.currentTarget).entries());
      const ownerId = Store.getCurrentUser().id;

      Store.getRecords().requests.unshift({
        id: Date.now(),
        resident: Store.getCurrentUser().name,
        ownerId: ownerId,
        zone: values.zone,
        type: values.type,
        date: TODAY,
        details: values.location + ": " + values.details,
        status: "Pending"
      });

      Store.addNotification("Report received", "Your " + values.type + " report has been submitted.", ownerId);
      Store.saveRecords();
      renderPage("my-requests");
      UI.showToast("Your report has been submitted.");
    });
  }

  function bindCalendar() {
    document.querySelectorAll("[data-month]").forEach(function (button) {
      button.addEventListener("click", function () {
        calendarMonth.setMonth(calendarMonth.getMonth() + Number(button.dataset.month));
        renderPage("my-schedule");
      });
    });

    document.querySelectorAll("[data-calendar-date]").forEach(function (button) {
      button.addEventListener("click", function () {
        const zone = Store.getZoneFor(Store.getCurrentUser());
        const schedule = Store.getRecords().schedules.find(function (item) {
          return item.zone === zone && item.date === button.dataset.calendarDate;
        });
        UI.showToast(schedule ? schedule.type + " · " + schedule.time : "No collection scheduled for this date.");
      });
    });
  }

  if (app.Auth.initDashboard("resident")) {
    renderPage(currentPage());
    window.addEventListener("hashchange", function () {
      renderPage(currentPage());
    });
  }
})();
