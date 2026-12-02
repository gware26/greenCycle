/* Collector dashboard: team assignments, status updates and problem reports. */
(function () {
  "use strict";

  const app = window.GreenCycle;
  const UI = app.UI;
  const Store = app.Store;
  const TODAY = app.TODAY;
  const PAGES = ["dashboard", "assignments", "collection-status", "collector-issues", "notifications", "profile"];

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
      case "assignments": return renderAssignments();
      case "collection-status": return renderCollectionStatus();
      case "collector-issues": return renderCollectorIssues();
      default: return "";
    }
  }

  function bind(page) {
    switch (page) {
      case "collection-status": bindStatusForm(); break;
      case "collector-issues": bindIssueForm(); break;
      case "assignments": bindCompleteButtons(); break;
      default: break;
    }
  }

  function getTeamSchedules() {
    const team = Store.getTeamFor(Store.getCurrentUser());
    return Store.getRecords().schedules.filter(function (schedule) {
      return schedule.team === team;
    });
  }

  function renderDashboard() {
    const team = Store.getTeamFor(Store.getCurrentUser());
    const tasks = getTeamSchedules().filter(function (schedule) {
      return schedule.date >= TODAY;
    });
    const completed = getTeamSchedules().filter(function (schedule) {
      return schedule.status === "Completed";
    }).length;
    const firstName = UI.escapeHtml(Store.getFirstName());
    const action = `<button class="btn primary" data-page="assignments">${UI.icon("truck")}View assignments</button>`;

    return `
      ${UI.pageHeading("COLLECTION STAFF", "Hello, " + firstName + " 👋", "Here is your collection activity and assigned work.", action)}

      <div class="stat-grid">
        ${UI.statCard("Today's assignments", tasks.filter(function (schedule) { return schedule.date === TODAY; }).length, "Scheduled for today", "calendar")}
        ${UI.statCard("Upcoming tasks", tasks.length, "Assigned collection runs", "truck")}
        ${UI.statCard("Completed this week", completed, "Collection tasks completed", "clipboard")}
      </div>

      <section class="panel">
        <div class="panel-head">
          <div><h2>Your upcoming assignments</h2><p>Tasks assigned to ${UI.escapeHtml(team)}</p></div>
          <button class="text-link" data-page="assignments">All assignments →</button>
        </div>
        ${renderTaskTable(tasks, false)}
      </section>

      <div class="notice-strip">
        ${UI.icon("leaf")}
        <span><strong>Collection reminder:</strong> Confirm your vehicle and equipment before starting each assigned route.</span>
      </div>`;
  }

  function renderAssignments() {
    const team = Store.getTeamFor(Store.getCurrentUser());

    return `
      ${UI.pageHeading("FIELD OPERATIONS", "My assignments", "Collection routes assigned to " + UI.escapeHtml(team) + ".")}
      <section class="panel no-pad">${renderTaskTable(getTeamSchedules(), true)}</section>`;
  }

  function renderTaskTable(tasks, showActions) {
    const headers = ["DATE", "ZONE", "WASTE TYPE", "TIME", "STATUS"];
    const rows = tasks.map(function (schedule) {
      const action = showActions
        ? `<button class="row-action" data-complete="${schedule.id}">Mark complete</button>`
        : "";

      return `
        <tr>
          <td><strong>${UI.formatDate(schedule.date)}</strong></td>
          <td>${UI.escapeHtml(schedule.zone)}</td>
          <td>${UI.escapeHtml(schedule.type)}</td>
          <td>${UI.escapeHtml(schedule.time)}</td>
          <td>${UI.statusBadge(schedule.status)}</td>
          ${showActions ? `<td>${action}</td>` : ""}
        </tr>`;
    });

    if (showActions) {
      headers.push("ACTION");
    }

    return UI.dataTable(headers, rows);
  }

  function renderCollectionStatus() {
    const options = getTeamSchedules().map(function (schedule) {
      const label = schedule.zone + " · " + UI.formatDate(schedule.date) + " · " + schedule.type;
      return `<option value="${schedule.id}">${UI.escapeHtml(label)}</option>`;
    }).join("");

    return `
      ${UI.pageHeading("FIELD OPERATIONS", "Update collection status", "Select an assigned collection and record its latest status.")}
      <section class="panel form-panel">
        <form id="status-form">
          <label>Collection assignment<select name="id" required>${options}</select></label>
          <label>New status
            <select name="status">
              <option>Scheduled</option>
              <option>In progress</option>
              <option>Completed</option>
            </select>
          </label>
          <button class="btn primary" type="submit">Save status update</button>
        </form>
      </section>`;
  }

  function renderCollectorIssues() {
    return `
      ${UI.pageHeading("FIELD SUPPORT", "Report a problem", "Send an operational issue to the administrator.")}
      <section class="panel form-panel">
        <form id="collector-issue-form">
          <label>Issue category
            <select name="type">
              <option>Vehicle problem</option>
              <option>Route access issue</option>
              <option>Equipment shortage</option>
              <option>Other</option>
            </select>
          </label>
          <label>Details<textarea name="details" rows="4" required placeholder="Describe the problem..."></textarea></label>
          <button class="btn primary" type="submit">Submit report</button>
        </form>
      </section>`;
  }

  function bindCompleteButtons() {
    document.querySelectorAll("[data-complete]").forEach(function (button) {
      button.addEventListener("click", function () {
        const schedule = Store.getRecords().schedules.find(function (item) {
          return item.id == button.dataset.complete;
        });

        if (!schedule) {
          return;
        }

        schedule.status = "Completed";
        Store.saveRecords();
        renderPage("assignments");
        UI.showToast("Collection marked completed.");
      });
    });
  }

  function bindStatusForm() {
    const form = document.getElementById("status-form");
    if (!form) {
      return;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      const values = Object.fromEntries(new FormData(form).entries());
      const schedule = Store.getRecords().schedules.find(function (item) {
        return item.id == values.id;
      });
      const ownTeam = Store.getTeamFor(Store.getCurrentUser());

      if (!schedule || schedule.team !== ownTeam) {
        UI.showToast("That assignment is not available to your team.", "error");
        return;
      }

      schedule.status = values.status;
      Store.saveRecords();
      renderPage("collection-status");
      UI.showToast("Collection status updated.");
    });
  }

  function bindIssueForm() {
    const form = document.getElementById("collector-issue-form");
    if (!form) {
      return;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      const values = Object.fromEntries(new FormData(form).entries());
      const ownerId = Store.getCurrentUser().id;

      Store.getRecords().requests.unshift({
        id: Date.now(),
        resident: Store.getCurrentUser().name + " (staff)",
        ownerId: ownerId,
        zone: "Operations",
        type: values.type,
        date: TODAY,
        details: values.details,
        status: "Pending"
      });

      Store.addNotification("Report sent", "Your operational report was sent to the administrator.", ownerId);
      Store.saveRecords();
      UI.showToast("Operational report sent to administrator.");
      location.hash = "#/dashboard";
    });
  }

  if (app.Auth.initDashboard("collector")) {
    renderPage(currentPage());
    window.addEventListener("hashchange", function () {
      renderPage(currentPage());
    });
  }
})();
