# SafeRoute – Project Documentation

## 1. Purpose and scope
SafeRoute is a web-based system for reporting and managing public-safety incidents. Residents submit
reports and follow their status; operators verify them; supervisors prioritise and assign them to response
units; unit members update progress; administrators manage roles, units and categories; managers read summaries.

**Scope note:** SafeRoute is an academic proposal/prototype. It is not an emergency dispatch service and does
not guarantee a response. External emergency services are never dispatched automatically.

## 2. Deliverables
| Part | Location | Notes |
|---|---|---|
| Browser prototype | `prototype/` | Plain HTML/CSS/JavaScript. Data kept in browser storage. All features below. |
| PHP + MySQL version | `php-version/` | Layered implementation of the core workflow (see section 9 for what it lacks). |
| This document | `docs/DOCUMENTATION.md` | |

## 3. Roles and demo accounts
Password for every demo account: `Demo#1234`.

| Role | Account | Can do |
|---|---|---|
| Resident | resident@demo.test, resident2@demo.test | Submit reports; see only own reports, history, notifications; answer clarification requests |
| Operator | operator@demo.test | Search/filter all reports; Submitted→Under Review→Verified; request clarification; reject; mark duplicates; dashboard |
| Supervisor | supervisor@demo.test | Everything an operator does, plus set priority, assign verified incidents to a unit, close resolved incidents |
| Response unit (3) | unit@ (Fire & Rescue), unit2@ (Campus Security), unit3@ (Medical Response) `demo.test` | See only incidents assigned to own unit; Assigned→In Progress→Resolved |
| Administrator | admin@demo.test | Supervisor abilities plus manage user roles, response units, categories |

## 4. Features (prototype)
- **Login / sign-up / log out.** Sign-up creates resident accounts (name, valid email, 8+ char password, confirmation, unique email).
- **Incident reporting** with category, description, location, optional time; validation; unique reference `SR-YYYY-NNNN`.
- **Status tracking** with audit history (who, what, when) for every change.
- **Review queue** with search and status filter; keyboard-operable rows.
- **Verification workflow** and **assignment** to a response unit with priority (Low/Medium/High/Critical).
- **Request clarification:** staff ask the resident a question during review; the resident answers; both are logged.
- **Reject** with mandatory reason; **duplicate detection** (same category + shared location word) with one-click "Mark as duplicate".
- **Notifications** to residents on status changes (in-app channel).
- **Dashboard:** counts by status, category, priority, location; CSV text export.
- **Administration:** change roles, add/deactivate units, add categories.
- **Accessibility:** skip link, visible focus, labelled form fields, aria-current tabs, announced toasts.
- **Map location picker and incident map:** residents click the map to drop a pin (typing a location becomes optional); staff see all incidents on one map and can click a pin to open the report. Uses Leaflet + OpenStreetMap when online (downloadable version); otherwise an offline grid map with the same behaviour.
- **Photo evidence:** up to 2 photos per report, resized to small JPEGs, shown in the report detail to people allowed to see that report.
- **Priority sorting and SLA timers:** the queue lists open reports first, by priority (Critical→Low), then oldest first. A Waiting column shows how long each open report has waited and flags it **Overdue** past its target: Critical 1 h, High 4 h, Medium 24 h, Low 72 h, no priority 24 h (constant `SLA` in `js/workflow.js`).
- **Dashboard charts:** reports per day (last 7 days) and open workload per response unit, drawn as inline SVG, plus an overdue count.
- **Email/SMS notification simulation:** administrators choose the channel (email, SMS, none) and switch the simulated provider up or down. When it is down, reports and status changes keep working (T-07); messages are marked *failed* in the outbox and can be re-sent with "Retry failed messages".
- **Korean / English UI:** the EN / 한국어 buttons translate all interface text, placeholders and labels. User-entered content (descriptions, names, locations) is never translated.
- **Visual design:** design tokens (colors, radius, shadow) in `css/styles.css`, colour-coded status badges, clearer buttons/forms/tables with hover and focus states, timeline dots in the audit history, Korean-friendly fonts and line breaking, reduced-motion support and a print layout.
- **Theme and mobile:** a Theme button cycles Auto → Light → Dark; layouts adapt to phone widths with larger tap targets and scrollable tabs.

### 4.1 Status workflow
```
Submitted → Under Review → Verified → Assigned → In Progress → Resolved → Closed
    └────────────┴────────────┴──→ Rejected   (staff, reason required)
```
| Transition | Who |
|---|---|
| Submitted→Under Review, Under Review→Verified | operator, supervisor, admin |
| Verified→Assigned (with unit + priority) | supervisor, admin |
| Assigned→In Progress, In Progress→Resolved | the unit the incident is assigned to |
| Resolved→Closed | supervisor, admin |
| Submitted/Under Review/Verified→Rejected | operator, supervisor, admin |

## 5. Code organisation (prototype)
Scripts are classic (shared global scope) and load in this order from `index.html`:

| File | Responsibility |
|---|---|
| `js/data.js` | Constants (statuses, transitions, tabs), seed demo data, storage, small helpers (`esc`, `toast`, `log`, `notify`) |
| `js/workflow.js` | Permission rules (`canSee`, `canMove`, role groups) plus SLA targets, waiting time, overdue test and queue ordering |
| `js/services.js` | Service layer: `submitReport`, `move`, `assign`, `setPri`, `reject`, `askInfo`, `answer`, `dups`, simulated email/SMS provider (`extNotify`, `retryOutbox`, `setProv`), admin actions. **All authorization is enforced here**, not just by hiding buttons |
| `js/map.js` | Map picker / incident map (Leaflet with offline grid fallback) and photo evidence handling |
| `js/i18n.js` | Korean/English dictionaries and translator, theme toggle |
| `js/views.js` | HTML rendering: forms, list, detail panel, dashboard, administration |
| `js/auth.js` | Login, sign-up, log out, password hashing (SHA-256), start-up `boot()` |
| `js/app.js` | `render()` router, demo reset, application start |
| `css/styles.css` | Styling: design tokens, status badge colours, light/dark themes, responsive and print rules |

Mapping to the architecture chapter: views = presentation, services + workflow = application/domain rules,
`data.js` storage = data layer. The PHP version follows the same split with a real database.

## 6. Data model
Conceptual model from the class diagram: `User(role)`, `IncidentReport`, `IncidentUpdate` (audit),
`ResponseUnit`, `Assignment`, `Notification`. In the PHP version these are the tables in `php-version/schema.sql`.
In the prototype they are JavaScript objects in browser storage (`users`, `units`, `reports` with embedded `log`, `notifs`, `cats`).

## 7. Requirement coverage
| Requirement | Prototype | PHP version |
|---|---|---|
| FR-01/02 submit, validate, reference number | Yes | Yes |
| FR-03 residents see own reports only | Yes | Yes |
| FR-04 search/filter/review | Yes | Yes |
| FR-05 statuses (plus Rejected) | Yes | Core 7 statuses |
| FR-06 priority + assignment | Yes | Yes |
| FR-07 audit with user/time | Yes | Yes |
| FR-08 role-based access | Yes (simulated) | Yes (server-side) |
| FR-09 dashboard + export | Yes (CSV text) | Dashboard only |
| FR-10 notifications | In-app + simulated email/SMS with failure handling | In-app |
| NFR-01 secure hashing, server auth | SHA-256 demo only | `password_hash`, prepared statements, CSRF |
| NFR-02 no access to others' reports | Yes | Yes (returns "not found") |
| NFR-05/08 usability, accessibility | Yes (mobile layout, keyboard, dark mode, Korean/English) | Basic |

## 8. Testing
**Automated:** `cd prototype && node tests/smoke.test.js` runs 32 checks (all roles render, password hash, T-01 to T-05, T-07,
rejection, clarification, duplicates, unit isolation, role-change protection, SLA ordering and overdue flags, provider-down
and retry, SMS channel, map pin and photo storage, Korean translation, charts, theme). PHP: `php-version/tests/WorkflowTest.php`
(PHPUnit; T-03, T-04, T-05 rules).

**Manual test plan (prototype):**
| ID | Steps | Expected |
|---|---|---|
| T-01 | Log in as resident, submit a valid report | Saved, new `SR-` reference shown |
| T-02 | Submit with empty location | Error shown, no report created |
| T-03 | As resident open a report; look for actions / try status change | No actions; change denied |
| T-04 | As operator move Submitted→Under Review | Saved with actor and time in history |
| T-05 | As supervisor assign a Verified report to a unit | Status Assigned, visible to that unit only |
| T-06 | As resident2 list reports | Only own reports appear |
| T-07 | Admin → Administration → set provider status to *down*; as operator move a report forward | Move succeeds; outbox shows *failed*; after setting *up* and pressing Retry it shows *sent* |
| T-08 | Performance with agreed load | Not measured in the prototype |
| M-01 | Resident: click the map, leave the location text empty, add a photo, submit | Report saved with a "Map pin" location, pin on staff map, photo in detail |
| M-02 | Operator: open queue | Overdue reports are red with ⏰; ordering is priority then age |
| M-03 | Click 한국어, then EN; press Theme repeatedly | Text switches language; theme cycles auto/light/dark |

## 9. Limitations and honest notes
- The prototype stores everything in the browser; passwords are hashed with SHA-256 only for demonstration. Real deployments need server-side auth.
- The PHP version has **not** been run in the authoring environment (no PHP/MySQL available there) – test it before submission.
- The PHP version lacks: Rejected status, clarification requests, duplicate detection, admin screens, CSV export, and automated DB-level tests (T-01, T-02, T-06, T-07, T-08).
- The live link cannot load map tiles (external requests are blocked there), so it shows the offline grid map; the downloadable `prototype/index.html` loads Leaflet and OpenStreetMap when online. Email/SMS is simulated, no real provider is contacted.
- Photos are resized and kept in browser storage (a few MB total); the PHP version would store files in a protected folder.
- Korean translation covers interface text; audit-log sentences are translated only for their fixed parts. Locations/descriptions entered by users stay as typed.
- The PHP version does not include any of the features in this section 4 added after the core workflow (map, photos, SLA, charts, simulated provider, Korean/English, theme).
- Duplicate detection is a simple heuristic (same category + shared location word).

## 10. Future work
Real email/SMS provider, server-side photo storage, more chart types and date ranges, more languages, password reset and lockout, retention rules, CI with GitHub Actions,
porting the prototype-only features to the PHP version, and approved integrations with official response organisations.

## 11. Rebuilding the single-file version
`python3 tools/build-single-file.py out.html` inlines `prototype/` into one self-contained HTML file (without Leaflet).

## 12. Before submission (from the proposal's Appendix B)
Replace team/instructor placeholders; confirm the allowed stack; record exact versions and licences of anything installed;
update the testing chapter with real executed results.
