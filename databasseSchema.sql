## Table `audit_logs`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  Nullable |
| `user_id` | `uuid` |  Nullable |
| `action` | `varchar` |  |
| `resource_type` | `varchar` |  Nullable |
| `resource_id` | `uuid` |  Nullable |
| `old_values` | `jsonb` |  Nullable |
| `new_values` | `jsonb` |  Nullable |
| `ip_address` | `varchar` |  Nullable |
| `user_agent` | `text` |  Nullable |
| `created_at` | `timestamptz` |  |

## Table `case_aggregations`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `title` | `varchar` |  |
| `category` | `varchar` |  |
| `description` | `text` |  Nullable |
| `status` | `varchar` |  |
| `case_count` | `int4` |  |
| `lead_lawyer` | `uuid` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `case_comments`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `case_id` | `uuid` |  |
| `tenant_id` | `uuid` |  |
| `author_id` | `uuid` |  |
| `content` | `text` |  |
| `is_internal` | `bool` |  |
| `created_at` | `timestamptz` |  |

## Table `case_documents`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `case_id` | `uuid` |  |
| `tenant_id` | `uuid` |  |
| `uploaded_by` | `uuid` |  |
| `file_name` | `varchar` |  |
| `file_url` | `varchar` |  |
| `file_type` | `varchar` |  Nullable |
| `file_size` | `int4` |  Nullable |
| `created_at` | `timestamptz` |  |

## Table `cases`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `submitted_by` | `uuid` |  |
| `assigned_lawyer` | `uuid` |  Nullable |
| `title` | `varchar` |  |
| `description` | `text` |  |
| `category` | `varchar` |  |
| `sub_category` | `varchar` |  Nullable |
| `priority` | `varchar` |  |
| `status` | `varchar` |  |
| `location_city` | `varchar` |  Nullable |
| `location_district` | `varchar` |  Nullable |
| `location_province` | `varchar` |  Nullable |
| `aggregation_id` | `uuid` |  Nullable |
| `meta` | `jsonb` |  |
| `submitted_at` | `timestamptz` |  |
| `resolved_at` | `timestamptz` |  Nullable |
| `updated_at` | `timestamptz` |  |

## Table `geographic_zones`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `province` | `varchar` |  |
| `division` | `varchar` |  Nullable |
| `district` | `varchar` |  |
| `city` | `varchar` |  |
| `latitude` | `numeric` |  Nullable |
| `longitude` | `numeric` |  Nullable |

## Table `lawyer_profiles`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `user_id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `bar_license_no` | `varchar` |  Nullable |
| `specialization` | `varchar` |  Nullable |
| `experience_years` | `int4` |  |
| `bio` | `text` |  Nullable |
| `service_city` | `varchar` |  Nullable |
| `service_district` | `varchar` |  Nullable |
| `service_province` | `varchar` |  Nullable |
| `office_latitude` | `numeric` |  Nullable |
| `office_longitude` | `numeric` |  Nullable |
| `max_radius_km` | `int4` |  |
| `verification_status` | `varchar` |  |
| `verified_by` | `uuid` |  Nullable |
| `verified_at` | `timestamptz` |  Nullable |
| `cases_handled` | `int4` |  |
| `rating` | `numeric` |  |

## Table `lawyer_service_areas`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `lawyer_id` | `uuid` |  |
| `tenant_id` | `uuid` |  |
| `city` | `varchar` |  |
| `district` | `varchar` |  Nullable |
| `province` | `varchar` |  |
| `is_primary` | `bool` |  |
| `created_at` | `timestamptz` |  |

## Table `notifications`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `user_id` | `uuid` |  |
| `title` | `varchar` |  |
| `message` | `text` |  |
| `type` | `varchar` |  |
| `is_read` | `bool` |  |
| `link` | `varchar` |  Nullable |
| `created_at` | `timestamptz` |  |

## Table `permissions`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `resource` | `varchar` |  |
| `action` | `varchar` |  |
| `description` | `text` |  Nullable |

## Table `role_permissions`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `role_id` | `uuid` | Primary |
| `permission_id` | `uuid` | Primary |

## Table `roles`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  Nullable |
| `name` | `varchar` |  |
| `display_name` | `varchar` |  |
| `description` | `text` |  Nullable |
| `is_system` | `bool` |  |
| `created_at` | `timestamptz` |  |

## Table `tenants`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `name` | `varchar` |  |
| `slug` | `varchar` |  Unique |
| `domain` | `varchar` |  Nullable |
| `plan` | `varchar` |  |
| `status` | `varchar` |  |
| `settings` | `jsonb` |  |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `users`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `tenant_id` | `uuid` |  |
| `email` | `varchar` |  |
| `password_hash` | `varchar` |  |
| `full_name` | `varchar` |  |
| `phone` | `varchar` |  Nullable |
| `cnic` | `varchar` |  Nullable |
| `avatar_url` | `varchar` |  Nullable |
| `role_id` | `uuid` |  |
| `is_verified` | `bool` |  |
| `is_active` | `bool` |  |
| `last_login` | `timestamptz` |  Nullable |
| `failed_login_attempts` | `int4` |  |
| `account_locked_until` | `timestamptz` |  Nullable |
| `email_verified_at` | `timestamptz` |  Nullable |
| `email_verification_token` | `varchar` |  Nullable |
| `password_reset_token` | `varchar` |  Nullable |
| `password_reset_token_expires` | `timestamptz` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

