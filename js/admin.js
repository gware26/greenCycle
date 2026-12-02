/* Administrator dashboard: schedules, zones, people, requests and reports. */
(function () {
  "use strict";

  const app = window.GreenCycle;
  const UI = app.UI;
  const Store = app.Store;
  const TODAY = app.TODAY;
  const PAGES = [
    "dashboard", "schedules", "zones", "residents", "staff", "users", "requests",
    "complaints", "reports", "announcements", "settings", "notifications", "profile"
  ];

  let scheduleFilter = "All";
  let requestFilter = "All";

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
      case "schedules": return renderSchedules();
      case "zones": return renderZones();
      case "residents": return renderResidents();
      case "staff": return renderStaff();
      case "users": return renderUsers();
      case "requests": return renderRequests();
      case "complaints": return renderComplaints();
      case "reports": return renderReports();
      case "announcements": return renderAnnouncements();
      case "settings": return renderSettings();
      default: return "";
    }
  }

  function bind(page) {
    bindPageActions();

    switch (page) {
      case "schedules": bindSchedules(); break;
      case "residents": bindTableSearch(); bindResidents(); break;
      case "staff": bindStaff(); break;
      case "users": bindTableSearch(); bindUsers(); break;
      case "requests": bindRequests(); break;
      case "settings": bindSettings(); break;
      default: break;
    }
  }

  function renderDashboard() {
    const records = Store.getRecords();
    const pending = records.requests.filter(function (request) {
      return request.status === "Pending";
    }).length;
    const upcoming = records.schedules.filter(function (schedule) {
      return schedule.date >= TODAY && schedule.status === "Scheduled";
    }).length;
    const greeting = "Good morning, " + UI.escapeHtml(Store.getFirstName()) + " 👋";

    return `
      ${UI.pageHeading("OVERVIEW", greeting, "Here’s what’s happening across your waste collection network today.", UI.actionButton("Create schedule", "new-schedule", "primary", "plus"))}

      <div class="stat-grid">
        ${UI.statCard("Registered residents", records.residents.length.toLocaleString(), "Across " + records.zones.length + " service zones", "users", "+8.2%")}
        ${UI.statCard("Upcoming collections", upcoming, "Scheduled collection runs", "calendar")}
        ${UI.statCard("Pending requests", pending, "Need your attention", "clipboard")}
        ${UI.statCard("Active collection zones", records.zones.length, "Service areas covered", "map")}
      </div>

      <div class="content-grid">
        <section class="panel panel-wide">
          <div class="panel-head">
            <div><h2>Collection schedule</h2><p>Upcoming collection activities</p></div>
            <button class="text-link" data-page="schedules">View all →</button>
          </div>
          ${UI.dataTable(["DATE", "ZONE", "COLLECTION TYPE", "TEAM", "STATUS"], records.schedules.filter(function (schedule) {
            return schedule.date >= TODAY;
          }).slice(0, 5).map(function (schedule) {
            return `
              <tr>
                <td><strong>${UI.formatDate(schedule.date)}</strong></td>
                <td>${UI.escapeHtml(schedule.zone)}</td>
                <td>${UI.escapeHtml(schedule.type)}</td>
                <td>${UI.escapeHtml(schedule.team)}</td>
                <td>${UI.statusBadge(schedule.status)}</td>
              </tr>`;
          }))}
        </section>

        <section class="panel">
          <div class="panel-head">
            <div><h2>Request overview</h2><p>Resident service requests</p></div>
            <button class="text-link" data-page="requests">See all →</button>
          </div>
          <div class="request-summary">
            ${renderRequestCount("Pending", "amber", records.requests)}
            ${renderRequestCount("In progress", "blue", records.requests)}
            ${renderRequestCount("Completed", "green", records.requests)}
          </div>
          <div class="mini-callout">
            <div class="mini-icon">${UI.icon("leaf")}</div>
            <div>
              <strong>Community impact</strong>
              <p>Keep schedules visible and residents informed to support cleaner neighborhoods.</p>
            </div>
          </div>
        </section>
      </div>

      <div class="content-grid lower-grid">
        <section class="panel">
          <div class="panel-head">
            <div><h2>Service zones</h2><p>Coverage at a glance</p></div>
            <button class="text-link" data-page="zones">Manage zones →</button>
          </div>
          <div class="zone-list">
            ${records.zones.map(function (zone) {
              return `
                <div class="zone-row">
                  <div class="zone-symbol">${UI.icon("map")}</div>
                  <div class="zone-info"><strong>${UI.escapeHtml(zone.name)}</strong><small>${UI.escapeHtml(zone.area)}</small></div>
                  <div class="zone-count"><strong>${zone.households.toLocaleString()}</strong><small>households</small></div>
                </div>`;
            }).join("")}
          </div>
        </section>

        <section class="panel">
          <div class="panel-head">
            <div><h2>Recent announcements</h2><p>Latest public updates</p></div>
            <button class="text-link" data-page="announcements">View all →</button>
          </div>
          ${records.announcements.slice(0, 2).map(function (announcement) {
            return `
              <div class="announcement-item">
                <span class="announcement-mark">${UI.icon("bell")}</span>
                <div>
                  <strong>${UI.escapeHtml(announcement.title)}</strong>
                  <p>${UI.escapeHtml(announcement.body)}</p>
                  <small>${UI.formatDate(announcement.date)}</small>
                </div>
              </div>`;
          }).join("")}
        </section>
      </div>`;
  }

  function renderRequestCount(status, dotStyle, requests) {
    const count = requests.filter(function (request) {
      return request.status === status;
    }).length;

    return `<div><span class="summary-dot ${dotStyle}"></span><span>${status}</span><strong>${count}</strong></div>`;
  }

  function renderSchedules() {
    const list = Store.getRecords().schedules.filter(function (schedule) {
      return scheduleFilter === "All" || schedule.status === scheduleFilter;
    });

    const filters = ["All", "Scheduled", "Completed"].map(function (filter) {
      return `<button class="filter-tab ${scheduleFilter === filter ? "selected" : ""}" data-filter="${filter}">${filter}</button>`;
    }).join("");

    const rows = list.map(function (schedule) {
      const search = [schedule.zone, schedule.type, schedule.team, schedule.date].join(" ").toLowerCase();

      return `
        <tr data-search="${UI.escapeHtml(search)}">
          <td><strong>${UI.formatDate(schedule.date)}</strong></td>
          <td>${UI.escapeHtml(schedule.zone)}</td>
          <td>${UI.escapeHtml(schedule.type)}</td>
          <td>${UI.escapeHtml(schedule.time)}</td>
          <td>${UI.escapeHtml(schedule.team)}</td>
          <td>${UI.statusBadge(schedule.status)}</td>
          <td><button class="row-action" data-edit-schedule="${schedule.id}">Edit</button></td>
        </tr>`;
    });

    return `
      ${UI.pageHeading("OPERATIONS", "Collection schedules", "Create, organize and monitor waste collection activities.", UI.actionButton("Add schedule", "new-schedule", "primary", "plus"))}
      <div class="toolbar">
        <div class="filter-tabs">${filters}</div>
        ${renderSearchBox("Search schedules...")}
      </div>
      <section class="panel no-pad">
        ${UI.dataTable(["DATE", "ZONE", "COLLECTION TYPE", "TIME", "ASSIGNED TEAM", "STATUS", "ACTION"], rows)}
      </section>`;
  }

  function bindSchedules() {
    document.querySelectorAll("[data-filter]").forEach(function (button) {
      button.addEventListener("click", function () {
        scheduleFilter = button.dataset.filter;
        renderPage("schedules");
      });
    });

    document.querySelectorAll("[data-edit-schedule]").forEach(function (button) {
      button.addEventListener("click", function () {
        const schedule = Store.getRecords().schedules.find(function (item) {
          return item.id == button.dataset.editSchedule;
        });
        openScheduleEditForm(schedule);
      });
    });

    bindTableSearch();
  }

  function renderZones() {
    const cards = Store.getRecords().zones.map(function (zone) {
      const collectionDays = String(zone.frequency).split(",").length;

      return `
        <article class="zone-card">
          <div class="zone-card-top">
            <span class="zone-symbol large">${UI.icon("map")}</span>
            <span class="zone-pill">ACTIVE AREA</span>
          </div>
          <h3>${UI.escapeHtml(zone.name)}</h3>
          <p>${UI.escapeHtml(zone.area)}</p>
          <div class="zone-metrics">
            <div><strong>${zone.households.toLocaleString()}</strong><small>Households</small></div>
            <div><strong>${collectionDays}</strong><small>Collection days</small></div>
          </div>
          <div class="zone-frequency">
            <small>COLLECTION FREQUENCY</small>
            <strong>${UI.escapeHtml(zone.frequency)}</strong>
          </div>
        </article>`;
    }).join("");

    return `
      ${UI.pageHeading("SERVICE AREAS", "Collection zones", "Manage neighborhoods, service coverage and collection frequency.", UI.actionButton("Add zone", "new-zone", "primary", "plus"))}
      <div class="zone-cards">${cards}</div>`;
  }

  function renderResidents() {
    const residents = Store.getRecords().residents;

    const rows = residents.map(function (resident) {
      const removeButton = resident.accountId
        ? '<button class="row-action" disabled title="Linked to a user account — manage it in User accounts">Remove</button>'
        : `<button class="row-action" data-delete-resident="${resident.id}">Remove</button>`;
      const search = [resident.name, resident.email, resident.zone, resident.address].join(" ").toLowerCase();

      return `
        <tr data-search="${UI.escapeHtml(search)}">
          <td>
            <div class="person-cell">
              <span class="avatar small-avatar">${UI.escapeHtml(Store.getInitials(resident.name))}</span>
              <strong>${UI.escapeHtml(resident.name)}</strong>
              ${resident.accountId ? '<small class="cell-sub">Has account</small>' : ""}
            </div>
          </td>
          <td>${UI.escapeHtml(resident.email)}</td>
          <td>${UI.escapeHtml(resident.zone)}</td>
          <td>${UI.escapeHtml(resident.address)}</td>
          <td>${removeButton}</td>
        </tr>`;
    });

    return `
      ${UI.pageHeading("PEOPLE", "Residents", "View and manage residents registered in the service areas.", UI.actionButton("Add resident", "new-resident", "primary", "plus"))}
      <div class="toolbar">
        ${renderSearchBox("Search residents...")}
        <span class="muted">${residents.length} registered residents</span>
      </div>
      <section class="panel no-pad">
        ${UI.dataTable(["RESIDENT", "EMAIL", "SERVICE ZONE", "ADDRESS", "ACTION"], rows)}
      </section>`;
  }

  function bindResidents() {
    document.querySelectorAll("[data-delete-resident]").forEach(function (button) {
      button.addEventListener("click", function () {
        if (!confirm("Remove this resident from the demo list?")) {
          return;
        }

        Store.getRecords().residents = Store.getRecords().residents.filter(function (resident) {
          return resident.id != button.dataset.deleteResident;
        });
        Store.saveRecords();
        renderPage("residents");
        UI.showToast("Resident removed.");
      });
    });
  }

  function renderStaff() {
    const rows = Store.getRecords().staff.map(function (member) {
      return `
        <tr>
          <td>
            <div class="person-cell">
              <span class="avatar small-avatar">${UI.escapeHtml(Store.getInitials(member.name))}</span>
              <strong>${UI.escapeHtml(member.name)}</strong>
              ${member.accountId ? '<small class="cell-sub">Has account</small>' : ""}
            </div>
          </td>
          <td>${UI.escapeHtml(member.team)}</td>
          <td>${UI.escapeHtml(member.role)}</td>
          <td>${UI.statusBadge(member.status)}</td>
          <td><button class="row-action" data-toggle-staff="${member.id}">Change status</button></td>
        </tr>`;
    });

    return `
      ${UI.pageHeading("OPERATIONS", "Staff & vehicles", "Manage collection personnel, teams and fleet assignments.", UI.actionButton("Add staff member", "new-staff", "primary", "plus"))}
      <section class="panel no-pad">
        ${UI.dataTable(["STAFF MEMBER", "TEAM", "ROLE", "AVAILABILITY", "ACTION"], rows)}
      </section>
      <div class="notice-strip">
        ${UI.icon("truck")}
        <span>Vehicle records are represented by team assignments in this frontend demonstration. A full fleet module can be connected to a backend later.</span>
      </div>`;
  }

  function bindStaff() {
    document.querySelectorAll("[data-toggle-staff]").forEach(function (button) {
      button.addEventListener("click", function () {
        const member = Store.getRecords().staff.find(function (item) {
          return item.id == button.dataset.toggleStaff;
        });
        member.status = member.status === "On duty" ? "Off duty" : "On duty";
        Store.saveRecords();
        renderPage("staff");
        UI.showToast("Staff availability updated.");
      });
    });
  }

  function renderUsers() {
    const accounts = Store.getAccounts();
    const activeAdmins = accounts.filter(function (account) {
      return account.role === "admin" && account.status !== "Disabled";
    }).length;

    const rows = accounts.map(function (account) {
      const isSelf = account.id === Store.getCurrentUser().id;
      const protectedAccount = isSelf || (account.role === "admin" && activeAdmins <= 1);
      const area = account.role === "resident" ? account.zone : account.role === "collector" ? account.team : "All areas";
      const search = [account.name, account.email, app.ROLE_LABELS[account.role]].join(" ").toLowerCase();
      const deleteTitle = "Cannot delete your own account or the last administrator";

      return `
        <tr data-search="${UI.escapeHtml(search)}">
          <td>
            <div class="person-cell">
              <span class="avatar small-avatar">${UI.escapeHtml(Store.getInitials(account.name))}</span>
              <strong>${UI.escapeHtml(account.name)}</strong>
              ${isSelf ? '<small class="cell-sub">You</small>' : ""}
            </div>
          </td>
          <td>${UI.escapeHtml(account.email)}</td>
          <td>${UI.roleBadge(account.role)}</td>
          <td>${UI.escapeHtml(area || "—")}</td>
          <td>${UI.statusBadge(account.status || "Active")}</td>
          <td>
            <div class="row-actions">
              <button class="row-action" data-edit-user="${UI.escapeHtml(account.id)}">Edit</button>
              <button class="row-action" data-reset-user="${UI.escapeHtml(account.id)}">Reset password</button>
              <button class="row-action danger" data-delete-user="${UI.escapeHtml(account.id)}" ${protectedAccount ? `disabled title="${deleteTitle}"` : ""}>Delete</button>
            </div>
          </td>
        </tr>`;
    });

    return `
      ${UI.pageHeading("ACCESS CONTROL", "User accounts", "Create and manage individual accounts and their assigned roles.", UI.actionButton("Create account", "new-user", "primary", "plus"))}
      <div class="notice-strip">
        ${UI.icon("shield")}
        <span><strong>Controlled access:</strong> only an administrator can issue Administrator or Collector accounts. Public registration always creates a Resident account.</span>
      </div>
      <div class="toolbar">
        ${renderSearchBox("Search accounts...")}
        <span class="muted">${accounts.length} individual accounts</span>
      </div>
      <section class="panel no-pad">
        ${UI.dataTable(["NAME", "EMAIL", "ROLE", "AREA / TEAM", "STATUS", "ACTIONS"], rows, "No accounts found.")}
      </section>`;
  }

  function bindUsers() {
    document.querySelectorAll("[data-edit-user]").forEach(function (button) {
      button.addEventListener("click", function () {
        openUserForm("edit", button.dataset.editUser);
      });
    });

    document.querySelectorAll("[data-reset-user]").forEach(function (button) {
      button.addEventListener("click", function () {
        openUserForm("reset", button.dataset.resetUser);
      });
    });

    document.querySelectorAll("[data-delete-user]").forEach(function (button) {
      button.addEventListener("click", function () {
        deleteUser(button.dataset.deleteUser);
      });
    });
  }

  function renderRequests() {
    const list = Store.getRecords().requests.filter(function (request) {
      return requestFilter === "All" || request.status === requestFilter;
    });

    const filters = ["All", "Pending", "In progress", "Completed"].map(function (filter) {
      return `<button class="filter-tab ${requestFilter === filter ? "selected" : ""}" data-request-filter="${filter}">${filter}</button>`;
    }).join("");

    const rows = list.map(function (request) {
      const search = [request.resident, request.zone, request.type, request.details].join(" ").toLowerCase();

      return `
        <tr data-search="${UI.escapeHtml(search)}">
          <td><strong>#${request.id}</strong></td>
          <td>${UI.escapeHtml(request.resident)}</td>
          <td>${UI.escapeHtml(request.zone)}</td>
          <td>${UI.escapeHtml(request.type)}</td>
          <td>${UI.formatDate(request.date)}</td>
          <td>${UI.statusBadge(request.status)}</td>
          <td>
            <select class="inline-select" data-request-status="${request.id}">
              <option ${request.status === "Pending" ? "selected" : ""}>Pending</option>
              <option ${request.status === "In progress" ? "selected" : ""}>In progress</option>
              <option ${request.status === "Completed" ? "selected" : ""}>Completed</option>
            </select>
          </td>
        </tr>`;
    });

    return `
      ${UI.pageHeading("SERVICE DESK", "Pickup requests", "Review resident requests and update their progress.", `<span class="count-chip">${Store.getRecords().requests.length} total requests</span>`)}
      <div class="toolbar">
        <div class="filter-tabs">${filters}</div>
        ${renderSearchBox("Search requests...")}
      </div>
      <section class="panel no-pad">
        ${UI.dataTable(["REQUEST ID", "RESIDENT", "ZONE", "REQUEST TYPE", "SUBMITTED", "STATUS", "UPDATE"], rows)}
      </section>`;
  }

  function bindRequests() {
    document.querySelectorAll("[data-request-filter]").forEach(function (button) {
      button.addEventListener("click", function () {
        requestFilter = button.dataset.requestFilter;
        renderPage("requests");
      });
    });

    document.querySelectorAll("[data-request-status]").forEach(function (select) {
      select.addEventListener("change", function () {
        const request = Store.getRecords().requests.find(function (item) {
          return item.id == select.dataset.requestStatus;
        });
        request.status = select.value;
        Store.saveRecords();
        renderPage("requests");
        UI.showToast("Request status updated.");
      });
    });

    bindTableSearch();
  }

  function renderComplaints() {
    return `
      ${UI.pageHeading("SERVICE DESK", "Complaints & issues", "Review service problems submitted by residents and collection staff.")}
      <section class="panel">
        <div class="empty-state">
          ${UI.icon("clipboard")}
          <h3>All reported issues are in one place</h3>
          <p>New issues submitted through resident and collector forms will appear here as service requests.</p>
          <button class="btn secondary" data-page="requests">View service requests</button>
        </div>
      </section>`;
  }

  function renderReports() {
    const records = Store.getRecords();
    const completed = records.schedules.filter(function (schedule) {
      return schedule.status === "Completed";
    }).length;
    const total = records.schedules.length || 1;

    const bars = ["Scheduled", "Completed"].map(function (status, index) {
      const count = records.schedules.filter(function (schedule) {
        return schedule.status === status;
      }).length;
      const width = Math.max(8, count / total * 100);

      return `
        <div class="bar-row">
          <span>${status}</span>
          <div class="bar-track">
            <div class="bar-fill ${index ? "fill-green" : ""}" style="width:${width}%"></div>
          </div>
          <strong>${count}</strong>
        </div>`;
    }).join("");

    return `
      ${UI.pageHeading("INSIGHTS", "Reports & analytics", "A snapshot of collection activity and service performance.")}
      <div class="stat-grid">
        ${UI.statCard("Total schedules", records.schedules.length, "All recorded collection runs", "calendar")}
        ${UI.statCard("Completed runs", completed, "Marked as completed", "clipboard")}
        ${UI.statCard("Open requests", records.requests.filter(function (request) { return request.status !== "Completed"; }).length, "Awaiting resolution", "users")}
        ${UI.statCard("Service zones", records.zones.length, "Active coverage areas", "map")}
      </div>
      <div class="content-grid">
        <section class="panel">
          <div class="panel-head"><div><h2>Collection status</h2><p>Based on sample schedule records</p></div></div>
          <div class="bar-chart">${bars}</div>
        </section>
        <section class="panel">
          <div class="panel-head"><div><h2>Requests by status</h2><p>Current service desk workload</p></div></div>
          <div class="request-summary">
            ${renderRequestCount("Pending", "amber", records.requests)}
            ${renderRequestCount("In progress", "blue", records.requests)}
            ${renderRequestCount("Completed", "green", records.requests)}
          </div>
          <button class="btn secondary full-btn" data-action="export">Export schedules CSV</button>
        </section>
      </div>`;
  }

  function renderAnnouncements() {
    const cards = Store.getRecords().announcements.map(function (announcement) {
      return `
        <article class="announcement-card">
          <div class="announcement-mark">${UI.icon("bell")}</div>
          <div class="announcement-content">
            <div class="announcement-meta">${UI.formatDate(announcement.date)} · ${UI.escapeHtml(announcement.audience)}</div>
            <h3>${UI.escapeHtml(announcement.title)}</h3>
            <p>${UI.escapeHtml(announcement.body)}</p>
          </div>
        </article>`;
    }).join("");

    return `
      ${UI.pageHeading("COMMUNICATION", "Announcements", "Share service updates and waste management information with residents.", UI.actionButton("New announcement", "new-announcement", "primary", "plus"))}
      <div class="announcement-list">${cards}</div>`;
  }

  function renderSettings() {
    const user = Store.getCurrentUser();

    return `
      ${UI.pageHeading("PREFERENCES", "Settings", "Manage the demonstration preferences and application information.")}
      <section class="panel settings-panel">
        <div><h2>Application settings</h2><p>These settings are local to this browser demonstration.</p></div>
        <div class="setting-row">
          <div><strong>Application name</strong><small>Displayed in the navigation and page title</small></div>
          <span class="setting-value">GreenCycle</span>
        </div>
        <div class="setting-row">
          <div><strong>Signed in as</strong><small>Your individual account and assigned role</small></div>
          <span class="setting-value">${UI.escapeHtml(user.name)} · ${UI.escapeHtml(app.ROLE_LABELS[user.role])}</span>
        </div>
        <div class="setting-row">
          <div><strong>Data storage</strong><small>Accounts, sessions and demo records are saved in browser storage</small></div>
          <span class="setting-value">Local browser</span>
        </div>
        <div class="setting-row">
          <div><strong>Demo data</strong><small>Restore the original sample records (accounts are kept)</small></div>
          <button class="btn secondary" id="settings-reset">Reset data</button>
        </div>
        <div class="setting-row">
          <div><strong>Security note</strong><small>This frontend demo is not production security</small></div>
          <button class="btn secondary" id="settings-logout">Sign out</button>
        </div>
      </section>`;
  }

  function bindSettings() {
    document.getElementById("settings-reset").addEventListener("click", app.Auth.resetDemo);
    document.getElementById("settings-logout").addEventListener("click", app.Auth.signOut);
  }

  function renderSearchBox(placeholder) {
    return `<div class="searchbox">${UI.icon("search")}<input id="table-search" placeholder="${placeholder}"></div>`;
  }

  function bindTableSearch() {
    const input = document.getElementById("table-search");
    if (!input) {
      return;
    }

    input.addEventListener("input", function () {
      const searchText = input.value.toLowerCase();
      document.querySelectorAll("tbody tr[data-search]").forEach(function (row) {
        row.hidden = !row.dataset.search.includes(searchText);
      });
    });
  }

  function bindPageActions() {
    document.querySelectorAll("[data-action]").forEach(function (button) {
      const action = button.dataset.action;

      if (action === "export") {
        button.addEventListener("click", UI.exportSchedulesCsv);
      } else if (action === "new-user") {
        button.addEventListener("click", function () { openUserForm("create"); });
      } else if (action.startsWith("new-")) {
        button.addEventListener("click", function () { openRecordForm(action); });
      }
    });
  }

  function openRecordForm(kind) {
    const forms = {
      "new-schedule": openScheduleForm,
      "new-zone": openZoneForm,
      "new-resident": openResidentForm,
      "new-staff": openStaffForm,
      "new-announcement": openAnnouncementForm
    };

    if (forms[kind]) {
      forms[kind]();
    }
  }

  function openScheduleForm() {
    const zones = zoneOptions();
    const teams = teamOptions();

    UI.openModal("Create collection schedule", `
      <form id="record-form" data-kind="schedule">
        <div class="form-grid">
          <label>Collection date<input name="date" type="date" min="2026-11-17" required></label>
          <label>Collection zone<select name="zone">${zones}</select></label>
          <label>Waste type
            <select name="type">
              <option>General waste</option>
              <option>Recyclables</option>
              <option>Organic waste</option>
              <option>Bulky waste</option>
            </select>
          </label>
          <label>Time window<input name="time" required placeholder="07:00 - 10:00"></label>
          <label class="span-2">Assigned team<select name="team">${teams}</select></label>
        </div>
        <button class="btn primary full-btn">Create schedule</button>
      </form>`);
    bindRecordForm();
  }

  function openZoneForm() {
    UI.openModal("Add collection zone", `
      <form id="record-form" data-kind="zone">
        <label>Zone name<input name="name" required placeholder="e.g. CMC"></label>
        <label>District / area<input name="area" required placeholder="e.g. Eastern district"></label>
        <label>Number of households<input name="households" type="number" min="1" required></label>
        <label>Collection frequency<input name="frequency" required placeholder="Monday, Wednesday, Friday"></label>
        <button class="btn primary full-btn">Add zone</button>
      </form>`);
    bindRecordForm();
  }

  function openResidentForm() {
    UI.openModal("Add resident", `
      <form id="record-form" data-kind="resident">
        <label>Full name<input name="name" required></label>
        <label>Email address<input name="email" type="email" required></label>
        <label>Service zone<select name="zone">${zoneOptions()}</select></label>
        <label>Home address<input name="address" required></label>
        <button class="btn primary full-btn">Add resident</button>
      </form>`);
    bindRecordForm();
  }

  function openStaffForm() {
    UI.openModal("Add staff member", `
      <form id="record-form" data-kind="staff">
        <label>Full name<input name="name" required></label>
        <label>Team<select name="team">${teamOptions()}</select></label>
        <label>Role
          <select name="role">
            <option>Collector</option>
            <option>Driver</option>
            <option>Team leader</option>
          </select>
        </label>
        <button class="btn primary full-btn">Add staff member</button>
      </form>`);
    bindRecordForm();
  }

  function openAnnouncementForm() {
    const audiences = ["All residents"].concat(Store.getRecords().zones.map(function (zone) {
      return zone.name;
    })).map(function (audience) {
      return `<option>${UI.escapeHtml(audience)}</option>`;
    }).join("");

    UI.openModal("New announcement", `
      <form id="record-form" data-kind="announcement">
        <label>Announcement title<input name="title" required></label>
        <label>Message<textarea name="body" rows="4" required></textarea></label>
        <label>Audience<select name="audience">${audiences}</select></label>
        <button class="btn primary full-btn">Publish announcement</button>
      </form>`);
    bindRecordForm();
  }

  function openScheduleEditForm(schedule) {
    UI.openModal("Update schedule", `
      <form id="schedule-edit-form">
        <label>Collection status
          <select name="status">
            <option ${schedule.status === "Scheduled" ? "selected" : ""}>Scheduled</option>
            <option ${schedule.status === "Completed" ? "selected" : ""}>Completed</option>
          </select>
        </label>
        <button class="btn primary full-btn">Save changes</button>
      </form>`);

    document.getElementById("schedule-edit-form").addEventListener("submit", function (event) {
      event.preventDefault();
      schedule.status = new FormData(event.currentTarget).get("status");
      Store.saveRecords();
      UI.closeModal();
      renderPage("schedules");
      UI.showToast("Schedule updated.");
    });
  }

  function bindRecordForm() {
    document.getElementById("record-form").addEventListener("submit", handleRecordSubmit);
  }

  function handleRecordSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    const kind = form.dataset.kind;
    const records = Store.getRecords();
    const id = Date.now();

    if (kind === "schedule") {
      records.schedules.unshift(Object.assign({id: id, status: "Scheduled"}, values));
    }
    if (kind === "zone") {
      records.zones.push({
        id: id,
        name: values.name,
        area: values.area,
        households: Number(values.households),
        frequency: values.frequency
      });
    }
    if (kind === "resident") {
      records.residents.push(Object.assign({id: id}, values));
    }
    if (kind === "staff") {
      records.staff.push(Object.assign({id: id, status: "On duty"}, values));
    }
    if (kind === "announcement") {
      records.announcements.unshift(Object.assign({id: id, date: TODAY}, values));
    }

    Store.saveRecords();
    UI.closeModal();
    renderPage(currentPage());
    UI.showToast("Saved successfully. Your demo data has been updated.");
  }

  function openUserForm(mode, id) {
    const user = mode === "create" ? null : Store.findAccountById(id);
    if (!user && mode !== "create") {
      return;
    }

    if (mode === "reset") {
      openPasswordResetForm(user);
      return;
    }

    const create = mode === "create";
    const roleOptions = ["resident", "collector", "admin"].map(function (role) {
      const selected = user ? user.role === role : role === "resident";
      return `<option value="${role}" ${selected ? "selected" : ""}>${UI.escapeHtml(app.ROLE_LABELS[role])}</option>`;
    }).join("");
    const isSelf = !create && user.id === Store.getCurrentUser().id;
    const statusDisabled = !create && user.status === "Disabled";

    UI.openModal(create ? "Create user account" : "Edit user account", `
      <form id="user-form" data-mode="${mode}" data-id="${create ? "" : UI.escapeHtml(user.id)}">
        <div class="form-grid">
          <label>Full name<input name="name" value="${create ? "" : UI.escapeHtml(user.name)}" required></label>
          <label>Email address<input name="email" type="email" value="${create ? "" : UI.escapeHtml(user.email)}" required></label>
          <label>Assigned role<select name="role" ${isSelf ? "disabled" : ""}>${roleOptions}</select></label>
          <label>Account status
            <select name="status">
              <option ${statusDisabled ? "" : "selected"}>Active</option>
              <option ${statusDisabled ? "selected" : ""}>Disabled</option>
            </select>
          </label>
          <label>Service zone<select name="zone">${zoneOptions(user && user.zone)}</select></label>
          <label>Assigned team<select name="team">${teamOptions(user && user.team)}</select></label>
        </div>
        <p class="modal-hint">Residents use the service zone; collectors use the assigned team. Administrators can access all workspaces.</p>
        ${create ? `
          <div class="form-grid">
            <label>Initial password<input name="password" type="password" required></label>
            <label>Confirm password<input name="confirm" type="password" required></label>
          </div>` : ""}
        <div class="form-alert" id="user-alert" role="alert" hidden></div>
        <button class="btn primary full-btn">${create ? "Create account" : "Save changes"}</button>
      </form>`);

    document.getElementById("user-form").addEventListener("submit", handleUserSubmit);
  }

  function openPasswordResetForm(user) {
    UI.openModal("Reset account password", `
      <form id="user-form" data-mode="reset" data-id="${UI.escapeHtml(user.id)}">
        <p class="modal-copy">Set a new password for <strong>${UI.escapeHtml(user.name)}</strong>.</p>
        <label>New password<input name="password" type="password" required></label>
        <label>Confirm new password<input name="confirm" type="password" required></label>
        <div class="form-alert" id="user-alert" role="alert" hidden></div>
        <button class="btn primary full-btn">Reset password</button>
      </form>`);

    document.getElementById("user-form").addEventListener("submit", handleUserSubmit);
  }

  function handleUserSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    const mode = form.dataset.mode;
    const user = mode === "create" ? null : Store.findAccountById(form.dataset.id);

    const name = String(values.name || (user && user.name) || "").trim();
    const email = String(values.email || (user && user.email) || "").trim().toLowerCase();
    const message = validateUserForm(mode, user, form.dataset.id, name, email, values);

    if (message) {
      UI.showFormMessage("#user-alert", message);
      UI.showToast(message, "error");
      return;
    }

    if (mode === "create") {
      createAccount(name, email, values);
    } else if (mode === "edit") {
      updateAccount(user, name, email, values);
    } else {
      user.passwordHash = Store.hashPassword(values.password);
      Store.saveAccounts();
      UI.showToast("Password reset for " + user.name + ".");
    }

    UI.closeModal();
    renderPage("users");
  }

  function validateUserForm(mode, user, id, name, email, values) {
    if (mode !== "reset") {
      if (name.length < 2) {
        return "Enter a full name (at least 2 characters).";
      }
      const emailMessage = UI.emailError(email);
      if (emailMessage) {
        return emailMessage;
      }
      const duplicate = Store.getAccounts().some(function (account) {
        return account.id !== id && account.email.toLowerCase() === email;
      });
      if (duplicate) {
        return "Another account already uses that email.";
      }
    }

    if (mode === "create" || mode === "reset") {
      const passwordMessage = UI.passwordError(values.password || "");
      if (passwordMessage) {
        return passwordMessage;
      }
      if (values.password !== values.confirm) {
        return "Passwords do not match.";
      }
    }

    if (mode === "edit") {
      if (user.id === Store.getCurrentUser().id && values.status === "Disabled") {
        return "You cannot disable your own account.";
      }

      const role = values.role || user.role;
      const activeAdmins = Store.getAccounts().filter(function (account) {
        return account.role === "admin" && account.status !== "Disabled";
      }).length;
      if (user.role === "admin" && role !== "admin" && activeAdmins <= 1) {
        return "At least one administrator must remain.";
      }
    }

    return "";
  }

  function createAccount(name, email, values) {
    const account = {
      id: "u" + Date.now().toString(36) + Math.random().toString(16).slice(2, 5),
      name: name,
      email: email,
      passwordHash: Store.hashPassword(values.password),
      role: values.role,
      zone: values.zone || (Store.getRecords().zones[0] && Store.getRecords().zones[0].name) || "Bole",
      address: "",
      team: values.team || "Team Alpha",
      createdAt: TODAY,
      status: values.status || "Active"
    };

    Store.addAccount(account);
    Store.syncAccountToDirectory(account);
    Store.addNotification("Account created", "An administrator created your " + app.ROLE_LABELS[account.role] + " account.", account.id);
    Store.saveRecords();
    UI.showToast(app.ROLE_LABELS[account.role] + " account created for " + account.name + ".");
  }

  function updateAccount(user, name, email, values) {
    const previousRole = user.role;
    user.name = name;
    user.email = email;
    user.role = values.role || user.role;
    user.zone = values.zone || user.zone;
    user.team = values.team || user.team;
    user.status = values.status || "Active";

    Store.saveAccounts();
    Store.syncAccountToDirectory(user);
    Store.saveRecords();

    const message = previousRole === user.role
      ? "Account updated."
      : user.name + " is now " + app.ROLE_LABELS[user.role] + ".";
    UI.showToast(message);
  }

  function deleteUser(id) {
    const user = Store.findAccountById(id);
    if (!user) {
      return;
    }
    if (id === Store.getCurrentUser().id) {
      UI.showToast("You cannot delete your own account.", "error");
      return;
    }

    const activeAdmins = Store.getAccounts().filter(function (account) {
      return account.role === "admin" && account.status !== "Disabled";
    }).length;
    if (user.role === "admin" && activeAdmins <= 1) {
      UI.showToast("At least one administrator must remain.", "error");
      return;
    }
    if (!confirm("Delete the account for " + user.name + " (" + user.email + ")?")) {
      return;
    }

    Store.removeAccount(id);
    Store.getRecords().residents = Store.getRecords().residents.filter(function (resident) {
      return resident.accountId !== id;
    });
    Store.getRecords().staff = Store.getRecords().staff.filter(function (member) {
      return member.accountId !== id;
    });
    Store.saveRecords();
    renderPage("users");
    UI.showToast("Account deleted.");
  }

  function zoneOptions(selectedName) {
    return Store.getRecords().zones.map(function (zone) {
      return `<option ${zone.name === selectedName ? "selected" : ""}>${UI.escapeHtml(zone.name)}</option>`;
    }).join("");
  }

  function teamOptions(selectedName) {
    return ["Team Alpha", "Team Bravo", "Team Charlie"].map(function (team) {
      return `<option ${team === selectedName ? "selected" : ""}>${team}</option>`;
    }).join("");
  }

  if (app.Auth.initDashboard("admin")) {
    renderPage(currentPage());
    window.addEventListener("hashchange", function () {
      renderPage(currentPage());
    });
  }
})();
