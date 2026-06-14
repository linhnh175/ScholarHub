# API Documentation

Base URL: `/api`

All endpoints return `application/json`. Error responses use `{ "error": "message" }`.

> The canonical API spec is `lib/api-spec/openapi.yaml`. This document is a human-readable summary.

---

## Health

### `GET /api/healthz`
Returns server health status.

**Response 200**
```json
{ "status": "ok" }
```

---

## Scholarships

### `GET /api/scholarships`
List scholarships with filtering and pagination.

**Query params**
| Param | Type | Description |
|---|---|---|
| page | integer | Default 1 |
| limit | integer | Default 20 |
| search | string | Full-text search on title/description |
| countryId | integer | Filter by country |
| degreeLevel | string | Filter by degree level |
| fundingType | string | Filter by funding type |
| categoryId | integer | Filter by category |
| deadline | string | Filter by deadline ≤ date (YYYY-MM-DD) |
| featured | boolean | Only featured scholarships |

**Response 200** — `PaginatedScholarships`
```json
{
  "data": [...],
  "total": 12,
  "page": 1,
  "limit": 20,
  "totalPages": 1
}
```

---

### `GET /api/scholarships/featured`
Returns up to 6 featured scholarships.

### `GET /api/scholarships/latest`
Returns the most recently added scholarships.

### `GET /api/scholarships/deadline-soon`
Returns scholarships with deadlines within the next 30 days.

### `GET /api/scholarships/:id`
Returns a single scholarship with country, university, and category embedded.

### `GET /api/scholarships/:id/similar`
Returns up to 4 scholarships in the same country or category.

### `POST /api/scholarships`
Create a scholarship (admin only). Body: `ScholarshipInput`.

### `PATCH /api/scholarships/:id`
Update a scholarship (admin only). Body: `ScholarshipUpdate`.

### `DELETE /api/scholarships/:id`
Delete a scholarship (admin only).

---

## Categories

### `GET /api/categories`
Returns all categories with scholarship counts.

### `POST /api/categories`
Create a category. Body: `{ name, slug, description?, icon? }`.

---

## Countries

### `GET /api/countries`
Returns all countries.

### `GET /api/countries/top-destinations`
Returns the top 8 countries by scholarship count.

### `GET /api/countries/:id`
Returns a single country.

### `POST /api/countries`
Create a country. Body: `{ name, code, flagEmoji?, continent?, description? }`.

---

## Universities

### `GET /api/universities`
List universities (optional `?countryId=` filter).

### `POST /api/universities`
Create a university. Body: `{ name, website?, logoUrl?, countryId?, ranking? }`.

---

## Saved Scholarships

### `GET /api/saved?userId=`
Returns all saved scholarships for a user, with embedded scholarship data.

### `POST /api/saved`
Save a scholarship. Body: `{ userId, scholarshipId }`.

### `DELETE /api/saved/:id`
Remove a saved record by **saved record ID** (not scholarshipId).

---

## Application Tracker

### `GET /api/applications?userId=`
Returns all application tracker entries for a user, with embedded scholarship data.

### `POST /api/applications`
Add to tracker. Body:
```json
{
  "userId": "user-1",
  "scholarshipId": 1,
  "status": "wishlist",
  "notes": "optional",
  "reminderDate": "2026-09-01"
}
```

### `PATCH /api/applications/:id`
Update status / notes / appliedAt / reminderDate. Body: `ApplicationUpdate`.

```json
{
  "status": "applied",
  "appliedAt": "2026-10-01T00:00:00Z",
  "reminderDate": "2026-09-15",
  "notes": "Submitted via online portal"
}
```

### `DELETE /api/applications/:id`
Remove from tracker.

---

## Student Profile

### `GET /api/profile/:userId`
Returns the student profile. Creates a blank profile if none exists.

**Response 200** — `StudentProfile`
```json
{
  "id": 1,
  "userId": "user-1",
  "firstName": "Alex",
  "lastName": "Johnson",
  "email": "alex@example.com",
  "nationality": "Nigerian",
  "currentCountry": "United Kingdom",
  "degreeLevel": "Master",
  "fieldOfStudy": "Computer Science",
  "gpa": 3.8,
  "completionScore": 85,
  "role": "student",
  "createdAt": "2026-01-01T00:00:00Z"
}
```

### `PATCH /api/profile/:userId`
Update profile fields. Body: `StudentProfileUpdate`.

Note: `gpa` is sent as a number; it is stored as `numeric` in the DB and returned as a float.

### `GET /api/profile/:userId/recommendations`
Returns up to 6 scholarships that match the user's profile (country preferences, degree level, field of study).

---

## Blog

### `GET /api/blog`
List blog posts. Query: `page`, `limit`, `category`, `tag`.

### `GET /api/blog/:slug`
Get a blog post by slug.

### `POST /api/blog`
Create a blog post (admin). Body: `BlogPostInput`.

### `PATCH /api/blog/:id`
Update a blog post (admin).

---

## Newsletter

### `POST /api/newsletter`
Subscribe an email. Body: `{ email }`. Returns 409 if already subscribed.

---

## Submissions

### `POST /api/submissions`
Submit a new scholarship opportunity.
```json
{
  "title": "...",
  "organization": "...",
  "description": "...",
  "fundingType": "Fully Funded",
  "degreeLevel": "Master",
  "applicationUrl": "https://...",
  "applicationDeadline": "2027-01-15",
  "fieldOfStudy": "Any",
  "submitterName": "Jane Doe",
  "submitterEmail": "jane@example.com"
}
```

### `GET /api/submissions?status=pending`
List submissions filtered by status (admin).

### `PATCH /api/submissions/:id/review`
Approve or reject a submission. Body: `{ status: "approved" | "rejected" }`.

---

## Stats

### `GET /api/stats`
Returns public platform stats: scholarship count, country count, university count, student count.

### `GET /api/admin/stats`
Returns detailed admin stats including application counts by status, newsletter sub count.

### `GET /api/admin/users`
Returns paginated user list from student_profiles.

---

## Error Codes

| Status | Meaning |
|---|---|
| 400 | Invalid request body or params (Zod parse failure) |
| 404 | Resource not found |
| 409 | Conflict (e.g. duplicate newsletter subscription) |
| 500 | Unhandled server error |
