# Business Requirements

## User Roles

| Role | Access |
|---|---|
| Student (anonymous) | Browse scholarships, view blog |
| Student (registered) | + Save, track, set reminders, profile, submit |
| Admin | + Review submissions, manage content, view platform stats |

> **Current status**: Auth is demo-mode (userId from localStorage). Role enforcement is pending Phase 2.

---

## Student User Flow

```mermaid
flowchart TD
    A[Land on Home] --> B{Search / Browse}
    B --> C[Scholarship Listing]
    C --> D[Scholarship Detail]
    D --> E{Action}
    E --> F[Save for Later]
    E --> G[Add to Tracker]
    E --> H[Set Deadline Reminder]
    E --> I[Apply Now ↗]
    F --> J[Dashboard / Saved Tab]
    G --> K[Dashboard / Applications Tab]
    K --> L[Update Status: Applied / Interview / Accepted / Rejected]
    H --> M[Reminder Banner on Dashboard]
```

---

## Admin Flow

```mermaid
flowchart TD
    A[Admin Dashboard] --> B[View Platform Stats]
    A --> C[Review Pending Submissions]
    C --> D{Decision}
    D -->|Approve| E[Submission → Published Scholarship]
    D -->|Reject| F[Submission marked rejected]
    A --> G[View User List]
```

---

## Scholarship Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Submitted: Community submission
    [*] --> Published: Direct admin entry
    Submitted --> UnderReview: Admin opens queue
    UnderReview --> Published: Approved
    UnderReview --> Rejected: Rejected
    Published --> Archived: Deadline passed
    Archived --> [*]
```

---

## Application Tracker Pipeline

```mermaid
stateDiagram-v2
    [*] --> Wishlist: Added to tracker
    Wishlist --> Applied: Student applies
    Applied --> Interview: Interview invite received
    Interview --> Accepted: Offer received
    Interview --> Rejected: Not selected
    Applied --> Rejected: Not shortlisted
    Accepted --> [*]
    Rejected --> [*]
```

---

## Submission Workflow

1. Student fills out `/submit` form (title, org, description, funding type, degree level, deadline, URL, contact)
2. Record saved with `status: "pending"` in `submissions` table
3. Admin sees it in the pending queue on `/admin`
4. Admin clicks Approve → submission is reviewed; future: auto-creates a scholarship record
5. Admin clicks Reject → `status: "rejected"`, removed from queue

> **Gap**: Approved submissions do not yet auto-create a `scholarships` record. This is manual today.

---

## Notification System (Phase 2 — not yet implemented)

### Deadline Reminders (Current)
- Stored in `localStorage` as JSON array
- Displayed as banners on `/dashboard` when `reminderDate <= today`
- No email sent — purely client-side

### Planned (Phase 2)
- User opts in to email reminders during reminder creation
- Cron job queries `applications.reminderDate` for today's date
- Sends transactional email via SendGrid/Resend
- User can unsubscribe per-scholarship or globally

---

## Key Business Rules

1. A scholarship must have a title, description, funding type, degree level, and application deadline to be published
2. `applicationDeadline` is stored as `date` string (`YYYY-MM-DD`); all deadline comparisons use UTC date only
3. A user may save the same scholarship multiple times (each creates a new record) — deduplication is handled at the UI layer
4. An application tracker entry is unique per `(userId, scholarshipId)` — the API does not enforce this uniquely today
5. Admin stats are computed at query time, not cached — acceptable at current scale
