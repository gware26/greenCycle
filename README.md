# GreenCycle — Waste Collection Schedule Management System

A responsive frontend demonstration built with **HTML5, CSS3 and vanilla JavaScript**. It provides individual accounts, role-based dashboards and shared demonstration data — no backend, framework or paid service is required.

## Run the project

1. Open the `GreenCycle` folder in VS Code.
2. Open `index.html` with the **Live Server** extension (recommended), or double-click `index.html` to open it directly from the file system.
3. The landing page sends you to **Sign in**. Use a demo account below, or create your own resident account.

The project works from `file://` as well as a local server because every script and stylesheet is loaded with a relative path and no build step is involved.

## Demo accounts

The login form has a **Demo accounts** section — click **Use** to fill the credentials, then click **Sign in**.

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin@greencycle.demo` | `Admin123!` |
| Resident | `marta@example.com` | `Resident123!` |
| Collector | `abel@greencycle.demo` | `Collector123!` |

Each role is redirected to its own dashboard after login. **Sign out** is available in the sidebar and the top bar.

## Project structure

```text
GreenCycle/
├── index.html                 Landing page and application entry point
├── pages/
│   ├── login.html             Sign-in form and demo credentials
│   ├── signup.html            Public resident registration form
│   ├── resident.html          Resident dashboard shell
│   ├── admin.html             Administrator dashboard shell
│   └── collector.html         Collector dashboard shell
├── css/
│   ├── style.css              Shared tokens, typography, buttons, forms, tables, dialogs, toasts
│   ├── auth.css               Login and registration layout
│   └── dashboard.css          Sidebar, top bar, cards, tables and role-specific layouts
├── js/
│   ├── data.js                Demo accounts, demo records, LocalStorage operations and shared UI helpers
│   ├── auth.js                Registration, login, logout, sessions, role guards and account pages
│   ├── resident.js            Resident dashboard modules
│   ├── admin.js               Administrator dashboard modules
│   └── collector.js           Collector dashboard modules
└── README.md
```

Each HTML page loads only the stylesheets and scripts it needs. The three dashboards share the same shell markup, while each role has its own JavaScript file that renders the modules available to that role.

## How it works

- **Accounts and sessions** live in `localStorage` (`greencycle_accounts_v1`, `greencycle_session_v1`).
- **Application records** live in `localStorage` (`greencycle_demo_db`) and are shared by all three dashboards. A **Reset demo data** button restores the original records.
- Passwords are obfuscated with a simple demo hash. This is **not** real security — it exists only so the demonstration can show individual accounts.
- Public registration always creates a **Resident** account. Administrators create Collector and Administrator accounts from **User accounts** in the administrator dashboard.
- Role guards in `auth.js` redirect visitors who are not signed in as the correct role.
- Dashboard modules use hash routes (for example `#/schedules`) so navigation works without reloading the page.

## Features

- Waste collection schedules with status editing and CSV export.
- Collection zones, residents and staff management.
- User-account administration: create, edit, reset password and delete.
- Pickup requests with status filters and updates.
- Complaint and issue reporting for residents and collectors.
- Collector assignments, status updates and operational reports.
- Dashboard statistics, reports, announcements, notifications and profile settings.
- Search and filtering on management tables.

## Notes for demonstration

- All data stays in the current browser. Clearing site data removes accounts, sessions and changes.
- The three dashboards operate on the same dataset, so a change made by one role is visible to the others after navigating to the relevant page.
- Source code is intentionally plain and unminified so each file can be opened and explained on its own.
