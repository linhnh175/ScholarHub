# Database Schema

All tables use PostgreSQL via Drizzle ORM. Schema files live in `lib/db/src/schema/`.

---

## Tables

### `countries`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | serial | PK | |
| name | text | NOT NULL | |
| code | text | NOT NULL | ISO 3166-1 alpha-2 |
| flag_emoji | text | | |
| continent | text | | |
| description | text | | |
| created_at | timestamptz | NOT NULL DEFAULT now() | |
| updated_at | timestamptz | NOT NULL DEFAULT now() | |

### `universities`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | serial | PK | |
| name | text | NOT NULL | |
| website | text | | |
| logo_url | text | | |
| country_id | integer | FK → countries.id | |
| ranking | integer | | QS/Times ranking |
| created_at | timestamptz | NOT NULL | |
| updated_at | timestamptz | NOT NULL | |

### `categories`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | serial | PK | |
| name | text | NOT NULL | e.g. "STEM", "Arts" |
| slug | text | NOT NULL UNIQUE | |
| description | text | | |
| icon | text | | Lucide icon name |
| created_at | timestamptz | NOT NULL | |
| updated_at | timestamptz | NOT NULL | |

### `scholarships`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | serial | PK | |
| title | text | NOT NULL | |
| description | text | NOT NULL | |
| funding_amount | text | | Free-text e.g. "Up to $50,000" |
| funding_type | text | NOT NULL DEFAULT 'Partially Funded' | Fully Funded / Partially Funded / Tuition Waiver / Living Stipend |
| degree_level | text | NOT NULL | Bachelor / Master / PhD / Any |
| field_of_study | text | | |
| country_id | integer | FK → countries.id | |
| university_id | integer | FK → universities.id | |
| category_id | integer | FK → categories.id | |
| organization | text | | Awarding body |
| application_deadline | date | NOT NULL | Stored as string YYYY-MM-DD, mode: "string" |
| eligibility_requirements | text | | |
| language_requirements | text | | |
| application_link | text | | |
| tags | text[] | NOT NULL DEFAULT '{}' | |
| is_featured | boolean | NOT NULL DEFAULT false | |
| is_fully_funded | boolean | NOT NULL DEFAULT false | |
| coverage_details | text | | |
| citizenship_eligibility | text | | |
| view_count | integer | NOT NULL DEFAULT 0 | |
| created_at | timestamptz | NOT NULL | |
| updated_at | timestamptz | NOT NULL | |

### `saved_scholarships`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | serial | PK | |
| user_id | text | NOT NULL | |
| scholarship_id | integer | NOT NULL FK → scholarships.id | |
| created_at | timestamptz | NOT NULL | |

### `applications`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | serial | PK | |
| user_id | text | NOT NULL | |
| scholarship_id | integer | NOT NULL FK → scholarships.id | |
| status | text | NOT NULL DEFAULT 'Interested' | wishlist / applied / interview / accepted / rejected |
| notes | text | | |
| applied_at | timestamptz | | When student actually applied |
| reminder_date | text | | YYYY-MM-DD; client-side reminders also stored here |
| created_at | timestamptz | NOT NULL | |
| updated_at | timestamptz | NOT NULL | |

### `student_profiles`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | serial | PK | |
| user_id | text | NOT NULL UNIQUE | |
| first_name | text | | |
| last_name | text | | |
| email | text | | |
| nationality | text | | |
| current_country | text | | |
| degree_level | text | | |
| field_of_study | text | | |
| gpa | numeric(4,2) | | Drizzle exposes as string; cast to float at API boundary |
| language_scores | text | | JSON string of scores |
| preferred_countries | text[] | | |
| preferred_fields | text[] | | |
| bio | text | | |
| completion_score | integer | NOT NULL DEFAULT 0 | 0–100 computed server-side |
| role | text | NOT NULL DEFAULT 'student' | |
| created_at | timestamptz | NOT NULL | |
| updated_at | timestamptz | NOT NULL | |

### `blog_posts`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | serial | PK | |
| title | text | NOT NULL | |
| slug | text | NOT NULL UNIQUE | |
| excerpt | text | | |
| content | text | NOT NULL | Markdown |
| cover_image | text | | URL |
| author | text | | |
| category | text | | |
| tags | text[] | NOT NULL DEFAULT '{}' | |
| read_time | integer | | Minutes |
| view_count | integer | NOT NULL DEFAULT 0 | |
| created_at | timestamptz | NOT NULL | |
| updated_at | timestamptz | NOT NULL | |

### `newsletter_subscribers`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | serial | PK | |
| email | text | NOT NULL UNIQUE | |
| created_at | timestamptz | NOT NULL | |

### `submissions`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | serial | PK | |
| title | text | NOT NULL | |
| organization | text | | |
| description | text | | |
| funding_type | text | | |
| degree_level | text | | |
| application_url | text | | |
| application_deadline | text | | |
| field_of_study | text | | |
| submitter_name | text | | |
| submitter_email | text | | |
| status | text | NOT NULL DEFAULT 'pending' | pending / approved / rejected |
| created_at | timestamptz | NOT NULL | |
| updated_at | timestamptz | NOT NULL | |

---

## Relationships

```
countries 1──* scholarships (country_id)
universities 1──* scholarships (university_id)
categories 1──* scholarships (category_id)
scholarships 1──* saved_scholarships (scholarship_id)
scholarships 1──* applications (scholarship_id)
countries 1──* universities (country_id)
```

`student_profiles`, `blog_posts`, `newsletter_subscribers`, and `submissions` are independent (no FK to scholarships at DB level).

---

## Indexing Strategy (Current)

Drizzle creates a primary key index on every `id` column. No additional indexes have been explicitly defined yet.

**Recommended indexes to add before production:**

```sql
-- Most common query: filter scholarships by country/degree/funding
CREATE INDEX idx_scholarships_country_id ON scholarships(country_id);
CREATE INDEX idx_scholarships_degree_level ON scholarships(degree_level);
CREATE INDEX idx_scholarships_funding_type ON scholarships(funding_type);
CREATE INDEX idx_scholarships_deadline ON scholarships(application_deadline);
CREATE INDEX idx_scholarships_is_featured ON scholarships(is_featured) WHERE is_featured = true;

-- Application tracker queries by user
CREATE INDEX idx_applications_user_id ON applications(user_id);
CREATE INDEX idx_saved_scholarships_user_id ON saved_scholarships(user_id);

-- Blog slug lookups
CREATE UNIQUE INDEX idx_blog_posts_slug ON blog_posts(slug);

-- Full-text search (future)
CREATE INDEX idx_scholarships_fts ON scholarships USING gin(to_tsvector('english', title || ' ' || description));
```

---

## Scaling Considerations

| Concern | Current | Recommended at 10k users |
|---|---|---|
| Indexes | None beyond PK | Add indexes listed above |
| Full-text search | `ILIKE %query%` | PostgreSQL `tsvector` or Meilisearch |
| Stats queries | Real-time COUNT(*) | Materialized view, refreshed hourly |
| Connection pooling | Direct `pg` pool | PgBouncer or Neon's built-in pooler |
| Media/images | External URLs only | Object storage (S3/R2) for uploads |
