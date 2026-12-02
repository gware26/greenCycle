/* Authentication, sessions, role access and shared account pages. */
(function () {
  "use strict";

  const app = window.GreenCycle;
  const UI = app.UI;
  const Store = app.Store;
  const AUTH_FIELDS = ["name", "email", "zone", "password", "confirm"];

  /* ---------------- page setup ---------------- */

  function initLanding() {
    UI.hydrateIcons();
  }

  function initAuthPage(mode) {
    UI.hydrateIcons();

    const user = Store.getCurrentUser();
    if (user) {
      location.replace(user.role + ".html");
      return;
    }

    const form = document.getElementById("auth-form");
    if (!form) {
      return;
    }

    document.querySelectorAll("[data-toggle-password]").forEach(function (button) {
      button.addEventListener("click", function () {
        togglePassword(button);
      });
    });

    document.querySelectorAll("[data-demo]").forEach(function (button) {
      button.addEventListener("click", function () {
        fillDemoCredentials(button.dataset.demo, form);
      });
    });

    AUTH_FIELDS.forEach(function (name) {
      const field = form.querySelector('[name="' + name + '"]');
      if (field) {
        field.addEventListener("input", function () { setFieldError(name, ""); });
        field.addEventListener("change", function () { setFieldError(name, ""); });
      }
    });

    form.addEventListener("submit", function (event) {
      if (mode === "signup") {
        handleSignup(event);
      } else {
        handleLogin(event);
      }
    });
  }

  function initDashboard(role) {
    const user = Store.getCurrentUser();
    if (!user) {
      location.replace("login.html");
      return false;
    }
    if (user.role !== role) {
      location.replace(user.role + ".html");
      return false;
    }

    UI.hydrateIcons();
    bindShell(user, role);
    return true;
  }

  function bindShell(user, role) {
    const nameField = document.getElementById("user-name");
    const roleField = document.getElementById("user-role");
    const initialsField = document.getElementById("user-initials");
    const breadcrumbField = document.getElementById("breadcrumb-role");

    if (nameField) { nameField.textContent = user.name; }
    if (roleField) { roleField.textContent = app.ROLE_LABELS[role]; }
    if (initialsField) { initialsField.textContent = Store.getInitials(user.name); }
    if (breadcrumbField) { breadcrumbField.textContent = app.ROLE_LABELS[role]; }

    bindNavigation(document);
    bindMobileSidebar();

    document.getElementById("logout").addEventListener("click", signOut);
    document.getElementById("logout-top").addEventListener("click", signOut);
    document.getElementById("reset-demo").addEventListener("click", resetDemo);
  }

  function setSidebarOpen(isOpen) {
    const sidebar = document.getElementById("sidebar");
    const backdrop = document.getElementById("sidebar-backdrop");
    const menuToggle = document.getElementById("menu-toggle");

    if (sidebar) {
      sidebar.classList.toggle("open", isOpen);
    }
    if (backdrop) {
      backdrop.classList.toggle("open", isOpen);
    }
    if (menuToggle) {
      menuToggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
    }
  }

  function bindMobileSidebar() {
    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.getElementById("menu-toggle");
    if (!sidebar || !menuToggle) {
      return;
    }

    let backdrop = document.getElementById("sidebar-backdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "sidebar-backdrop";
      backdrop.className = "sidebar-backdrop";
      sidebar.parentNode.insertBefore(backdrop, sidebar);
    }

    let closeButton = document.getElementById("sidebar-close");
    if (!closeButton) {
      closeButton = document.createElement("button");
      closeButton.id = "sidebar-close";
      closeButton.type = "button";
      closeButton.className = "icon-button sidebar-close";
      closeButton.setAttribute("aria-label", "Close menu");
      closeButton.innerHTML = UI.icon("close");
      sidebar.prepend(closeButton);
    }

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.addEventListener("click", function () {
      setSidebarOpen(!sidebar.classList.contains("open"));
    });
    closeButton.addEventListener("click", function () {
      setSidebarOpen(false);
    });
    backdrop.addEventListener("click", function () {
      setSidebarOpen(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && sidebar.classList.contains("open")) {
        setSidebarOpen(false);
      }
    });

    window.addEventListener("hashchange", function () {
      setSidebarOpen(false);
    });
  }

  function bindNavigation(root) {
    (root || document).querySelectorAll("[data-page]").forEach(function (element) {
      if (element.dataset.bound) {
        return;
      }
      element.dataset.bound = "true";
      element.addEventListener("click", function (event) {
        event.preventDefault();
        location.hash = "#/" + element.dataset.page;
        setSidebarOpen(false);
      });
    });
  }

  function signOut() {
    Store.signOut();
    UI.closeModal();
    location.href = "login.html";
  }

  function resetDemo() {
    if (!confirm("Reset all demo data? Registered accounts will be kept.")) {
      return;
    }
    Store.resetRecords();
    UI.closeModal();
    location.reload();
  }

  /* ---------------- login and registration ---------------- */

  function togglePassword(button) {
    const input = button.closest(".input-wrap").querySelector("input");
    const showPassword = input.type === "password";

    input.type = showPassword ? "text" : "password";
    button.innerHTML = UI.icon(showPassword ? "eyeOff" : "eye");
    button.setAttribute("aria-label", showPassword ? "Hide password" : "Show password");
  }

  function fillDemoCredentials(accountId, form) {
    const account = app.DemoData.accounts.find(function (item) {
      return item.id === accountId;
    });
    if (!account) {
      return;
    }

    form.querySelector('[name="email"]').value = account.email;
    form.querySelector('[name="password"]').value = account.password;
    clearErrors();
    showAlert("Filled " + app.ROLE_LABELS[account.role] + " demo credentials. Click Sign in.", "success");
    form.querySelector('[name="password"]').focus();
  }

  function setFieldError(name, message) {
    const error = document.getElementById("err-" + name);
    const field = document.querySelector('#auth-form [name="' + name + '"]');

    if (error) {
      error.textContent = message;
      error.hidden = !message;
    }
    if (field) {
      field.classList.toggle("invalid", Boolean(message));
    }
  }

  function clearErrors() {
    AUTH_FIELDS.forEach(function (name) {
      setFieldError(name, "");
    });

    const alert = document.getElementById("auth-alert");
    if (alert) {
      alert.hidden = true;
      alert.textContent = "";
    }
  }

  function showAlert(message, type) {
    const alertType = type || "error";
    const alert = document.getElementById("auth-alert");
    if (!alert) {
      return;
    }

    alert.textContent = message;
    alert.className = "auth-alert " + (alertType === "error" ? "error" : "success");
    alert.hidden = false;
  }

  function handleLogin(event) {
    event.preventDefault();

    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    const email = String(values.email || "").trim();
    const password = String(values.password || "");

    clearErrors();
    let isValid = true;

    const emailMessage = UI.emailError(email);
    if (emailMessage) {
      setFieldError("email", emailMessage);
      isValid = false;
    }
    if (!password) {
      setFieldError("password", "Enter your password.");
      isValid = false;
    }
    if (!isValid) {
      showAlert("Please correct the highlighted fields.");
      return;
    }

    const user = Store.findAccountByEmail(email);
    if (!user || user.passwordHash !== Store.hashPassword(password)) {
      setFieldError("password", "Email or password is incorrect.");
      showAlert("We couldn't sign you in. Check your email and password.");
      UI.showToast("Sign in failed. Please check your credentials.", "error");
      return;
    }
    if (user.status === "Disabled") {
      showAlert("This account has been disabled. Contact an administrator.");
      return;
    }

    Store.signIn(user, Boolean(values.remember));
    location.href = user.role + ".html";
  }

  function handleSignup(event) {
    event.preventDefault();

    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    const name = String(values.name || "").trim();
    const email = String(values.email || "").trim().toLowerCase();

    clearErrors();
    let isValid = true;

    if (name.length < 2) {
      setFieldError("name", "Enter your full name.");
      isValid = false;
    }

    const emailMessage = UI.emailError(email);
    if (emailMessage) {
      setFieldError("email", emailMessage);
      isValid = false;
    } else if (Store.findAccountByEmail(email)) {
      setFieldError("email", "An account with this email already exists.");
      isValid = false;
    }

    const passwordMessage = UI.passwordError(values.password || "");
    if (passwordMessage) {
      setFieldError("password", passwordMessage);
      isValid = false;
    }
    if (values.password !== values.confirm) {
      setFieldError("confirm", "Passwords do not match.");
      isValid = false;
    }
    if (!values.zone) {
      setFieldError("zone", "Choose a service zone.");
      isValid = false;
    }
    if (!isValid) {
      showAlert("Please correct the highlighted fields.");
      return;
    }

    const user = {
      id: "u" + Date.now().toString(36),
      name: name,
      email: email,
      passwordHash: Store.hashPassword(values.password),
      role: "resident",
      zone: values.zone,
      address: String(values.address || "").trim(),
      team: "",
      createdAt: app.TODAY,
      status: "Active"
    };

    Store.addAccount(user);
    Store.syncAccountToDirectory(user);
    Store.addNotification("Account created", "Your resident account is ready. Explore your dashboard and collection schedule.", user.id);
    Store.saveRecords();
    Store.signIn(user, Boolean(values.remember));
    location.href = "resident.html";
  }

  /* ---------------- shared account pages ---------------- */

  function renderAccountPage(page) {
    return page === "notifications" ? renderNotifications() : renderProfile();
  }

  function bindAccountPage(page) {
    if (page === "notifications") {
      bindNotifications();
    } else {
      bindProfile();
    }
  }

  function renderNotifications() {
    const user = Store.getCurrentUser();
    const cards = Store.getNotificationsFor().map(function (notification) {
      return `
        <article class="announcement-card ${notification.read ? "read" : ""}">
          <div class="announcement-mark">${UI.icon("bell")}</div>
          <div class="announcement-content">
            <div class="announcement-meta">${UI.formatDate(notification.date)} · ${notification.read ? "Read" : "New"}</div>
            <h3>${UI.escapeHtml(notification.title)}</h3>
            <p>${UI.escapeHtml(notification.body)}</p>
          </div>
        </article>`;
    }).join("") || '<div class="empty-state">You are all caught up.</div>';

    return `
      ${UI.pageHeading("UPDATES", "Notifications", "Collection reminders and service updates for " + UI.escapeHtml(user.name) + ".")}
      <div class="announcement-list">${cards}</div>
      <button class="btn secondary" data-action="read-notifications">Mark all as read</button>`;
  }

  function bindNotifications() {
    const button = document.querySelector('[data-action="read-notifications"]');
    if (!button) {
      return;
    }

    button.addEventListener("click", function () {
      Store.getNotificationsFor().forEach(function (notification) {
        notification.read = true;
      });
      Store.saveRecords();
      refreshPage();
      UI.showToast("Notifications marked as read.");
    });
  }

  function renderProfile() {
    const user = Store.getCurrentUser();
    const roleLabel = app.ROLE_LABELS[user.role];
    const isResident = user.role === "resident";
    const areaLabel = user.role === "collector" ? "ASSIGNED TEAM" : "SERVICE ZONE";
    const areaValue = user.role === "collector" ? user.team : user.zone;
    const detailLabel = isResident ? "HOME ADDRESS" : "MEMBER SINCE";
    const detailValue = isResident ? (user.address || "Not set") : UI.formatDate(user.createdAt || app.TODAY);

    return `
      ${UI.pageHeading("ACCOUNT", "My profile", "Manage your personal details and password. Signed in as " + UI.escapeHtml(roleLabel) + ".")}

      <section class="panel profile-panel">
        <div class="profile-avatar">${UI.escapeHtml(Store.getInitials(user.name))}</div>
        <div>
          <h2>${UI.escapeHtml(user.name)}</h2>
          <p>${UI.escapeHtml(roleLabel)} · ${UI.escapeHtml(user.status || "Active")} account</p>
        </div>
        <div class="profile-details">
          <div><small>EMAIL ADDRESS</small><strong>${UI.escapeHtml(user.email)}</strong></div>
          <div><small>${areaLabel}</small><strong>${UI.escapeHtml(areaValue || "Not set")}</strong></div>
          <div><small>${detailLabel}</small><strong>${UI.escapeHtml(detailValue)}</strong></div>
        </div>
      </section>

      <div class="content-grid">
        <section class="panel">
          <div class="panel-head">
            <div>
              <h2>Edit personal details</h2>
              <p>Changes are saved to your individual account.</p>
            </div>
          </div>
          <form id="profile-form" class="profile-form">
            <div class="form-grid">
              <label>Full name<input name="name" value="${UI.escapeHtml(user.name)}" required></label>
              <label>Email address<input name="email" type="email" value="${UI.escapeHtml(user.email)}" required></label>
              ${renderAreaField(user, isResident)}
            </div>
            <div class="form-alert" id="profile-alert" role="alert" hidden></div>
            <button class="btn primary" type="submit">Save changes</button>
          </form>
        </section>

        <section class="panel">
          <div class="panel-head">
            <div>
              <h2>Change password</h2>
              <p>Use your current password to confirm the change.</p>
            </div>
          </div>
          <form id="password-form" class="profile-form">
            <label>Current password<input name="current" type="password" required></label>
            <label>New password<input name="next" type="password" required></label>
            <label>Confirm new password<input name="confirm" type="password" required></label>
            <div class="form-alert" id="password-alert" role="alert" hidden></div>
            <button class="btn secondary" type="submit">Update password</button>
          </form>
        </section>
      </div>

      <div class="notice-strip">
        ${UI.icon("shield")}
        <span>For this browser-only demonstration, passwords are stored as a simple demo hash in localStorage. Never use this approach for a real service.</span>
      </div>`;
  }

  function renderAreaField(user, isResident) {
    if (isResident) {
      const options = Store.getRecords().zones.map(function (zone) {
        return `<option ${zone.name === user.zone ? "selected" : ""}>${UI.escapeHtml(zone.name)}</option>`;
      }).join("");

      return `
        <label>Service zone<select name="zone">${options}</select></label>
        <label>Home address<input name="address" value="${UI.escapeHtml(user.address || "")}"></label>`;
    }

    const teams = ["Team Alpha", "Team Bravo", "Team Charlie"].map(function (team) {
      return `<option ${team === user.team ? "selected" : ""}>${team}</option>`;
    }).join("");

    return `<label>Assigned team<select name="team">${teams}</select></label>`;
  }

  function bindProfile() {
    const detailsForm = document.getElementById("profile-form");
    const passwordForm = document.getElementById("password-form");

    if (detailsForm) {
      detailsForm.addEventListener("submit", handleProfileUpdate);
    }
    if (passwordForm) {
      passwordForm.addEventListener("submit", handlePasswordUpdate);
    }
  }

  function handleProfileUpdate(event) {
    event.preventDefault();

    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    const name = String(values.name || "").trim();
    const email = String(values.email || "").trim().toLowerCase();
    const emailMessage = UI.emailError(email);

    let message = "";
    if (name.length < 2) {
      message = "Enter your full name.";
    } else if (emailMessage) {
      message = emailMessage;
    } else {
      const taken = Store.getAccounts().some(function (account) {
        return account.id !== Store.getCurrentUser().id && account.email.toLowerCase() === email;
      });
      if (taken) {
        message = "That email is already used by another account.";
      }
    }

    if (message) {
      UI.showFormMessage("#profile-alert", message);
      UI.showToast(message, "error");
      return;
    }

    const user = Store.getCurrentUser();
    user.name = name;
    user.email = email;

    if (user.role === "resident") {
      user.zone = values.zone;
      user.address = String(values.address || "").trim();
    }
    if (user.role === "collector") {
      user.team = values.team;
    }

    Store.saveAccounts();
    Store.syncAccountToDirectory(user);
    Store.saveRecords();
    document.getElementById("user-name").textContent = name;
    document.getElementById("user-initials").textContent = Store.getInitials(name);
    UI.hideFormMessage("#profile-alert");
    UI.showToast("Profile updated successfully.");
    refreshPage();
  }

  function handlePasswordUpdate(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    const user = Store.getCurrentUser();

    let message = "";
    if (Store.hashPassword(values.current || "") !== user.passwordHash) {
      message = "Your current password is incorrect.";
    } else {
      message = UI.passwordError(values.next || "");
    }
    if (!message && values.next !== values.confirm) {
      message = "New passwords do not match.";
    }

    if (message) {
      UI.showFormMessage("#password-alert", message);
      UI.showToast(message, "error");
      return;
    }

    user.passwordHash = Store.hashPassword(values.next);
    Store.saveAccounts();
    form.reset();
    UI.hideFormMessage("#password-alert");
    UI.showToast("Password updated successfully.");
  }

  function refreshPage() {
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }

  app.Auth = {
    initLanding: initLanding,
    initAuthPage: initAuthPage,
    initDashboard: initDashboard,
    bindNavigation: bindNavigation,
    signOut: signOut,
    resetDemo: resetDemo,
    renderAccountPage: renderAccountPage,
    bindAccountPage: bindAccountPage
  };

  const pageKind = document.body.dataset.appPage;
  if (pageKind === "landing") {
    initLanding();
  } else if (pageKind === "login" || pageKind === "signup") {
    initAuthPage(pageKind);
  }
})();
