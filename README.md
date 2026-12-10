# SafeRoute – Emergency Reporting and Public Safety Incident Management

Software Engineering course project (502098-002/3). Academic system – **not** an emergency dispatch
service. Use fictional data only. In a real emergency, contact your official emergency number.

```
saferoute-project/
├── README.md                  ← you are here
├── docs/
│   └── DOCUMENTATION.md       ← full project documentation (start here)
├── CONTRIBUTING.md            ← branching, commits, pull requests
├── .github/                   ← CI workflow, pull-request and issue templates
├── tools/build-single-file.py ← inlines the prototype into one HTML file
├── prototype/                 ← runs in any browser, no server needed
│   ├── index.html             ← open this file
│   ├── css/styles.css
│   ├── js/                    ← data, workflow, services, map, i18n, views, auth, app
│   └── tests/smoke.test.js    ← Node test of rules and services
└── php-version/               ← PHP 8 + MySQL implementation (layered/MVC-style)
    ├── public/index.php, src/, schema.sql, tests/, scripts/seed.php
    └── README.md
```

## Quick start (prototype)
Open `prototype/index.html` in a browser (online: real OpenStreetMap; offline: grid map). Use EN / 한국어 and Theme in the header. Log in with a demo account (password `Demo#1234`):
`resident@demo.test`, `operator@demo.test`, `supervisor@demo.test`, `unit@demo.test`,
`unit2@demo.test`, `unit3@demo.test`, `admin@demo.test`. Run tests: `cd prototype && node tests/smoke.test.js`.

## Quick start (PHP version)
See `php-version/README.md`.
