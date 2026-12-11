# Database design

Entity-relationship diagram of the current PHP/MySQL schema (`php-version/schema.sql`).

```mermaid
erDiagram
    response_units |o--o{ users : "has members"
    response_units |o--o{ incident_reports : "currently assigned"
    users ||--o{ incident_reports : submits
    incident_reports ||--o{ incident_updates : "audit history"
    users ||--o{ incident_updates : performs
    incident_reports ||--o{ assignments : "assignment log"
    response_units ||--o{ assignments : receives
    users ||--o{ assignments : "assigned by"
    users ||--o{ notifications : receives
    incident_reports ||--o{ notifications : triggers

    response_units {
        int id PK
        string name
        string area
        boolean active
    }
    users {
        int id PK
        string name
        string email UK
        string password_hash
        enum role
        int unit_id FK
    }
    incident_reports {
        int id PK
        string ref UK
        int user_id FK
        string category
        text description
        string location
        datetime occurred_at
        enum status
        enum priority
        int unit_id FK
        timestamp created_at
    }
    incident_updates {
        int id PK
        int report_id FK
        int user_id FK
        string old_status
        string new_status
        string note
        timestamp created_at
    }
    assignments {
        int id PK
        int report_id FK
        int unit_id FK
        int assigned_by FK
        timestamp assigned_at
    }
    notifications {
        int id PK
        int user_id FK
        int report_id FK
        string channel
        string message
        timestamp sent_at
        string delivery_status
    }
```

## How the current code uses it
- `incident_reports.unit_id` is the unit the report is currently assigned to. `assignments` is the log of who assigned which unit and when (both are written together in `Reports::assign`).
- `incident_updates` is the audit history shown on a report page.
- Status and role are ENUM columns. The prototype also has a `Rejected` status that this schema does not.
- Categories are a constant in `src/Reports.php`, not a table.
- The prototype also stores map coordinates, photos, clarification requests and duplicate links. The PHP schema has no columns for them yet.
