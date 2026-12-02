/* Shared foundation: demo data, browser storage and small UI helpers. */
(function () {
  "use strict";

  const app = window.GreenCycle = window.GreenCycle || {};
  const RECORDS_KEY = "greencycle_demo_db";
  const ACCOUNTS_KEY = "greencycle_accounts_v1";
  const SESSION_KEY = "greencycle_session_v1";

  app.TODAY = "2026-11-17";
  app.ROLE_LABELS = {
    admin: "Administrator",
    resident: "Resident",
    collector: "Collector"
  };

  const ICON_PATHS = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',
    truck: '<path d="M3 6h11v12H3zM14 10h4l3 3v5h-7z"/><circle cx="7.5" cy="19" r="1.5"/><circle cx="17.5" cy="19" r="1.5"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M8 10h8M8 14h8M8 18h5"/>',
    chart: '<path d="M3 3v18h18M8 16v-5M13 16V7M18 16v-9"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4 1.4-1.1a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1 0 2z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    leaf: '<path d="M20 4c-8 0-14 3-14 10a6 6 0 0 0 6 6c7 0 10-6 8-16Z"/><path d="M4 21c2-5 6-8 12-11"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    logout: '<path d="M10 17l5-5-5-5M15 12H3M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/>',
    close: '<path d="m18 6-12 12M6 6l12 12"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M3 3l18 18M10.6 10.6a3 3 0 0 0 4.2 4.2M9.4 5.3A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.2 6.2A17 17 0 0 0 2 12s3.6 7 10 7a10.7 10.7 0 0 0 4-.7"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>'
  };

  /* ---------------- demonstration data ---------------- */

  app.DemoData = {
    accounts: [
      {
        id: "u-admin",
        name: "Admin User",
        email: "admin@greencycle.demo",
        password: "Admin123!",
        role: "admin",
        zone: "",
        address: "",
        team: "",
        createdAt: "2026-11-01"
      },
      {
        id: "u-marta",
        name: "Marta Bekele",
        email: "marta@example.com",
        password: "Resident123!",
        role: "resident",
        zone: "Bole",
        address: "Bole, Woreda 03",
        team: "",
        createdAt: "2026-11-02"
      },
      {
        id: "u-abel",
        name: "Abel Tesfaye",
        email: "abel@greencycle.demo",
        password: "Collector123!",
        role: "collector",
        zone: "",
        address: "",
        team: "Team Alpha",
        createdAt: "2026-11-03"
      }
    ],

    records: {
      schedules: [
        { id: 101, zone: "Bole", date: "2026-11-18", time: "07:00 - 10:00", type: "General waste", team: "Team Alpha", status: "Scheduled" },
        { id: 102, zone: "Kazanchis", date: "2026-11-18", time: "10:00 - 13:00", type: "Recyclables", team: "Team Bravo", status: "Scheduled" },
        { id: 103, zone: "Piassa", date: "2026-11-19", time: "07:00 - 10:00", type: "General waste", team: "Team Charlie", status: "Scheduled" },
        { id: 104, zone: "Bole", date: "2026-11-20", time: "07:00 - 10:00", type: "Organic waste", team: "Team Alpha", status: "Scheduled" },
        { id: 105, zone: "Sar Bet", date: "2026-11-16", time: "08:00 - 11:00", type: "General waste", team: "Team Bravo", status: "Completed" },
        { id: 106, zone: "Kazanchis", date: "2026-11-15", time: "09:00 - 12:00", type: "Recyclables", team: "Team Charlie", status: "Completed" }
      ],
      requests: [
        { id: 501, resident: "Marta Bekele", zone: "Bole", type: "Extra pickup", date: "2026-11-17", details: "Two additional bags after a family event.", status: "Pending" },
        { id: 502, resident: "Dawit Tadesse", zone: "Piassa", type: "Missed collection", date: "2026-11-16", details: "The scheduled collection did not arrive.", status: "In progress" },
        { id: 503, resident: "Hana Girma", zone: "Kazanchis", type: "Bulky waste", date: "2026-11-14", details: "Old furniture needs collection.", status: "Completed" }
      ],
      residents: [
        { id: 1, name: "Marta Bekele", email: "marta@example.com", zone: "Bole", address: "Bole, Woreda 03" },
        { id: 2, name: "Dawit Tadesse", email: "dawit@example.com", zone: "Piassa", address: "Piassa, near the post office" },
        { id: 3, name: "Hana Girma", email: "hana@example.com", zone: "Kazanchis", address: "Kazanchis, Woreda 08" },
        { id: 4, name: "Samuel Abebe", email: "samuel@example.com", zone: "Sar Bet", address: "Sar Bet, Woreda 02" }
      ],
      zones: [
        { id: 1, name: "Bole", area: "Eastern district", households: 1240, frequency: "Monday, Wednesday, Friday" },
        { id: 2, name: "Kazanchis", area: "Central district", households: 980, frequency: "Tuesday, Thursday, Saturday" },
        { id: 3, name: "Piassa", area: "Historic district", households: 760, frequency: "Monday, Wednesday, Saturday" },
        { id: 4, name: "Sar Bet", area: "Southern district", households: 840, frequency: "Tuesday, Friday" }
      ],
      staff: [
        { id: 1, name: "Abel Tesfaye", team: "Team Alpha", role: "Driver", status: "On duty" },
        { id: 2, name: "Rahel Worku", team: "Team Alpha", role: "Collector", status: "On duty" },
        { id: 3, name: "Mekdes Alemu", team: "Team Bravo", role: "Team leader", status: "On duty" },
        { id: 4, name: "Yonas Kebede", team: "Team Charlie", role: "Driver", status: "Off duty" }
      ],
      announcements: [
        { id: 1, title: "Collection schedule update", body: "Collection in Bole will begin one hour earlier on Friday.", date: "2026-11-16", audience: "All residents" },
        { id: 2, title: "Keep recyclables separate", body: "Please place clean paper, plastic and metal in a separate container.", date: "2026-11-14", audience: "All residents" }
      ],
      notifications: [
        { id: 1, title: "Upcoming collection", body: "General waste collection is scheduled for your area tomorrow.", date: "2026-11-17", read: false },
        { id: 2, title: "Request received", body: "Your extra pickup request has been received.", date: "2026-11-17", read: false }
      ]
    }
  };

  /* ---------------- browser storage ---------------- */

  let records = loadRecords();
  let accounts = loadAccounts();
  let currentUser = restoreSession();

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  /* Obfuscation for the demo only. A real app must hash passwords on a server. */
  function hashPassword(password) {
    const text = "greencycle-demo::" + String(password);
    let hash = 5381;

    for (let index = 0; index < text.length; index++) {
      hash = ((hash << 5) + hash + text.charCodeAt(index)) | 0;
    }

    return (hash >>> 0).toString(16).padStart(8, "0");
  }

  function saveList(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn("Could not save data to browser storage.", error);
    }
  }

  function loadAccounts() {
    try {
      const saved = localStorage.getItem(ACCOUNTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {
      console.warn("Could not read saved accounts.", error);
    }

    const seeded = app.DemoData.accounts.map(function (account) {
      const stored = Object.assign({}, account, {passwordHash: hashPassword(account.password), status: "Active"});
      delete stored.password;
      return stored;
    });

    saveList(ACCOUNTS_KEY, seeded);
    return seeded;
  }

  function saveAccounts() {
    saveList(ACCOUNTS_KEY, accounts);
  }

  /* Older saved records get owner links so personal activity stays with its account. */
  function migrateRecords(data) {
    const migrated = (data && typeof data === "object") ? data : clone(app.DemoData.records);
    const collections = ["schedules", "requests", "residents", "zones", "staff", "announcements", "notifications"];

    collections.forEach(function (name) {
      if (!Array.isArray(migrated[name])) {
        migrated[name] = [];
      }
    });

    migrated.requests.forEach(function (request) {
      if (!request.ownerId && request.resident === "Marta Bekele") {
        request.ownerId = "u-marta";
      }
    });

    const martaRecord = migrated.residents.find(function (resident) {
      return resident.email === "marta@example.com";
    });
    if (martaRecord && !martaRecord.accountId) {
      martaRecord.accountId = "u-marta";
    }

    const abelRecord = migrated.staff.find(function (member) {
      return member.name === "Abel Tesfaye";
    });
    if (abelRecord && !abelRecord.accountId) {
      abelRecord.accountId = "u-abel";
    }

    migrated.notifications.forEach(function (notification) {
      if (!notification.ownerId) {
        notification.ownerId = "u-marta";
      }
    });

    ["u-admin", "u-marta", "u-abel"].forEach(function (accountId) {
      const notificationId = "welcome-" + accountId;
      const exists = migrated.notifications.some(function (notification) {
        return notification.id === notificationId;
      });

      if (!exists) {
        const demoAccount = app.DemoData.accounts.find(function (account) {
          return account.id === accountId;
        });
        const role = demoAccount ? demoAccount.role : "resident";

        migrated.notifications.unshift({
          id: notificationId,
          title: "Welcome to GreenCycle",
          body: "Your " + app.ROLE_LABELS[role] + " account is ready.",
          date: app.TODAY,
          read: false,
          ownerId: accountId
        });
      }
    });

    return migrated;
  }

  function loadRecords() {
    try {
      const saved = localStorage.getItem(RECORDS_KEY);
      return migrateRecords(saved ? JSON.parse(saved) : clone(app.DemoData.records));
    } catch (error) {
      console.warn("Could not read saved demo records.", error);
      return migrateRecords(clone(app.DemoData.records));
    }
  }

  function saveRecords() {
    saveList(RECORDS_KEY, records);
  }

  function resetRecords() {
    records = migrateRecords(clone(app.DemoData.records));
    saveRecords();
  }

  function restoreSession() {
    let saved = null;

    try {
      saved = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
    } catch (error) {
      return null;
    }

    if (!saved) {
      return null;
    }

    try {
      const session = JSON.parse(saved);
      return accounts.find(function (account) {
        return account.id === session.id && account.status !== "Disabled";
      }) || null;
    } catch (error) {
      return null;
    }
  }

  function signIn(user, remember) {
    try {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);

      const session = JSON.stringify({id: user.id, at: Date.now()});
      const storage = remember ? localStorage : sessionStorage;
      storage.setItem(SESSION_KEY, session);
    } catch (error) {
      console.warn("Could not save the login session.", error);
    }

    currentUser = user;
  }

  function signOut() {
    try {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
    } catch (error) {
      console.warn("Could not clear the login session.", error);
    }

    currentUser = null;
  }

  function findAccountByEmail(email) {
    const search = String(email || "").trim().toLowerCase();
    return accounts.find(function (account) {
      return account.email.toLowerCase() === search;
    });
  }

  function findAccountById(id) {
    return accounts.find(function (account) {
      return account.id === id;
    });
  }

  function addAccount(account) {
    accounts.push(account);
    saveAccounts();
  }

  function removeAccount(id) {
    accounts = accounts.filter(function (account) {
      return account.id !== id;
    });
    saveAccounts();
  }

  function getInitials(name) {
    const parts = String(name || "").trim().split(/\s+/);
    const letters = parts.map(function (part) {
      return part.charAt(0);
    }).join("").slice(0, 2).toUpperCase();

    return letters || "GC";
  }

  function getFirstName() {
    const name = currentUser ? currentUser.name : "there";
    return String(name).trim().split(/\s+/)[0];
  }

  function getZoneFor(user) {
    return (user && user.zone) || (records.zones[0] && records.zones[0].name) || "Bole";
  }

  function getTeamFor(user) {
    return (user && user.team) || "Team Alpha";
  }

  function getUserRequests() {
    if (!currentUser) {
      return [];
    }

    return records.requests.filter(function (request) {
      return request.ownerId === currentUser.id || (!request.ownerId && request.resident === currentUser.name);
    });
  }

  function getNotificationsFor() {
    if (!currentUser) {
      return [];
    }

    return records.notifications.filter(function (notification) {
      return !notification.ownerId || notification.ownerId === currentUser.id;
    });
  }

  function addNotification(title, body, ownerId) {
    records.notifications.unshift({
      id: "n" + Date.now() + Math.random().toString(16).slice(2),
      title: title,
      body: body,
      date: app.TODAY,
      read: false,
      ownerId: ownerId || (currentUser && currentUser.id)
    });
  }

  /* Keep the admin directory consistent with accounts that have a login. */
  function syncAccountToDirectory(account) {
    records.residents = records.residents.filter(function (resident) {
      return resident.accountId !== account.id;
    });
    records.staff = records.staff.filter(function (member) {
      return member.accountId !== account.id;
    });

    if (account.role === "resident") {
      records.residents.push({
        id: Date.now(),
        name: account.name,
        email: account.email,
        zone: account.zone || getZoneFor(account),
        address: account.address || "",
        accountId: account.id
      });
    }

    if (account.role === "collector") {
      records.staff.push({
        id: Date.now(),
        name: account.name,
        team: account.team || "Team Alpha",
        role: "Collector",
        status: "On duty",
        accountId: account.id
      });
    }
  }

  app.Store = {
    getRecords: function () { return records; },
    saveRecords: saveRecords,
    resetRecords: resetRecords,
    getAccounts: function () { return accounts; },
    saveAccounts: saveAccounts,
    addAccount: addAccount,
    removeAccount: removeAccount,
    findAccountByEmail: findAccountByEmail,
    findAccountById: findAccountById,
    getCurrentUser: function () { return currentUser; },
    signIn: signIn,
    signOut: signOut,
    hashPassword: hashPassword,
    getInitials: getInitials,
    getFirstName: getFirstName,
    getZoneFor: getZoneFor,
    getTeamFor: getTeamFor,
    getUserRequests: getUserRequests,
    getNotificationsFor: getNotificationsFor,
    addNotification: addNotification,
    syncAccountToDirectory: syncAccountToDirectory
  };

  /* ---------------- shared UI helpers ---------------- */

  function escapeHtml(value) {
    return String(value === undefined || value === null ? "" : value).replace(/[&<>"']/g, function (character) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[character];
    });
  }

  function formatDate(value) {
    if (!value) {
      return "—";
    }
    return new Date(String(value) + "T00:00:00").toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }

  function icon(name) {
    const path = ICON_PATHS[name] || ICON_PATHS.grid;

    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + path + '</svg>';
  }

  function hydrateIcons(root) {
    (root || document).querySelectorAll("[data-icon]").forEach(function (element) {
      element.insertAdjacentHTML("afterbegin", icon(element.dataset.icon));
      element.removeAttribute("data-icon");
    });
  }

  function pageHeading(kicker, title, description, actionHtml) {
    return `
      <div class="page-heading">
        <div>
          <div class="eyebrow">${kicker}</div>
          <h1>${title}</h1>
          <p>${description}</p>
        </div>
        ${actionHtml || ""}
      </div>`;
  }

  function actionButton(label, actionName, style, iconName) {
    const buttonStyle = style || "primary";
    const buttonIcon = iconName ? icon(iconName) : "";

    return `<button class="btn ${buttonStyle}" data-action="${actionName}">${buttonIcon}${label}</button>`;
  }

  function statCard(label, value, subtext, iconName, trend) {
    return `
      <article class="stat-card">
        <div class="stat-top">
          <span>${label}</span>
          <span class="stat-icon">${icon(iconName)}</span>
        </div>
        <div class="stat-value">${value}</div>
        <div class="stat-foot">${trend ? `<b>${trend}</b>` : ""} ${subtext}</div>
      </article>`;
  }

  function statusBadge(status) {
    const style = String(status).toLowerCase().replace(/\s/g, "-");
    return `<span class="status status-${style}">${escapeHtml(status)}</span>`;
  }

  function roleBadge(role) {
    return `<span class="role-badge role-${role}">${escapeHtml(app.ROLE_LABELS[role] || role)}</span>`;
  }

  function dataTable(headers, rows, emptyMessage) {
    const body = rows.length
      ? rows.join("")
      : `<tr><td colspan="${headers.length}" class="empty-cell">${emptyMessage || "No records found."}</td></tr>`;

    return `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>${headers.map(function (header) { return `<th>${header}</th>`; }).join("")}</tr>
          </thead>
          <tbody>${body}</tbody>
        </table>
      </div>`;
  }

  function openModal(title, bodyHtml) {
    document.getElementById("modal-root").innerHTML = `
      <div class="modal-backdrop" data-close-modal>
        <section class="modal" role="dialog" aria-modal="true">
          <div class="modal-head">
            <h2>${title}</h2>
            <button class="icon-button" data-close-modal aria-label="Close dialog">${icon("close")}</button>
          </div>
          ${bodyHtml}
        </section>
      </div>`;

    document.querySelectorAll("[data-close-modal]").forEach(function (element) {
      element.addEventListener("click", function (event) {
        if (event.target === element || element.closest(".modal-head")) {
          closeModal();
        }
      });
    });
  }

  function closeModal() {
    document.getElementById("modal-root").innerHTML = "";
  }

  function showToast(message, type) {
    const toast = document.createElement("div");
    toast.className = "toast" + (type === "error" ? " error" : "");
    toast.innerHTML = `<span class="toast-check">${type === "error" ? "!" : "✓"}</span>${escapeHtml(message)}`;

    document.getElementById("toast-region").appendChild(toast);
    window.setTimeout(function () { toast.remove(); }, 3500);
  }

  function showFormMessage(selector, message) {
    const element = document.querySelector(selector);
    if (element) {
      element.textContent = message;
      element.hidden = false;
    }
  }

  function hideFormMessage(selector) {
    const element = document.querySelector(selector);
    if (element) {
      element.hidden = true;
    }
  }

  function emailError(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? "" : "Enter a valid email address.";
  }

  function passwordError(password) {
    if (!password) {
      return "Password is required.";
    }
    if (password.length < 8) {
      return "Use at least 8 characters.";
    }
    if (!/[A-Za-z]/.test(password)) {
      return "Include at least one letter.";
    }
    if (!/\d/.test(password)) {
      return "Include at least one number.";
    }
    return "";
  }

  function exportSchedulesCsv() {
    const allRecords = app.Store.getRecords();
    const rows = [["Date", "Zone", "Waste type", "Time", "Team", "Status"]];

    allRecords.schedules.forEach(function (schedule) {
      rows.push([schedule.date, schedule.zone, schedule.type, schedule.time, schedule.team, schedule.status]);
    });

    const csv = rows.map(function (row) {
      return row.map(function (value) {
        return '"' + String(value).replace(/"/g, '""') + '"';
      }).join(",");
    }).join("\n");

    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], {type: "text/csv"}));
    link.download = "greencycle-schedules.csv";
    link.click();
    URL.revokeObjectURL(link.href);

    showToast("Schedule report exported.");
  }

  app.UI = {
    escapeHtml: escapeHtml,
    formatDate: formatDate,
    icon: icon,
    hydrateIcons: hydrateIcons,
    pageHeading: pageHeading,
    actionButton: actionButton,
    statCard: statCard,
    statusBadge: statusBadge,
    roleBadge: roleBadge,
    dataTable: dataTable,
    openModal: openModal,
    closeModal: closeModal,
    showToast: showToast,
    showFormMessage: showFormMessage,
    hideFormMessage: hideFormMessage,
    emailError: emailError,
    passwordError: passwordError,
    exportSchedulesCsv: exportSchedulesCsv
  };
})();
