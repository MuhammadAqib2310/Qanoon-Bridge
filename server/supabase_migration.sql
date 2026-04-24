-- ============================================================
-- QanoonBridge — Complete Database Migration for Supabase
-- Run this entire file in Supabase SQL Editor
-- Dashboard: https://supabase.com/dashboard/project/tccblikqwjptonszfdkb/sql/new
-- ============================================================

-- Enable UUID extension (already enabled in Supabase, but safe to run)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- 1. TENANTS
-- ============================================================
CREATE TABLE IF NOT EXISTS tenants (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(100) NOT NULL,
    slug        VARCHAR(50)  NOT NULL UNIQUE,
    domain      VARCHAR(255),
    plan        VARCHAR(20)  NOT NULL DEFAULT 'free' CHECK (plan IN ('free','basic','premium')),
    status      VARCHAR(20)  NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended','trial')),
    settings    JSONB        NOT NULL DEFAULT '{}',
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 2. ROLES
-- ============================================================
CREATE TABLE IF NOT EXISTS roles (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id    UUID REFERENCES tenants(id) ON DELETE CASCADE,
    name         VARCHAR(50)  NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    description  TEXT,
    is_system    BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 3. PERMISSIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS permissions (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    resource    VARCHAR(50) NOT NULL,
    action      VARCHAR(50) NOT NULL,
    description TEXT,
    UNIQUE (resource, action)
);

-- ============================================================
-- 4. ROLE_PERMISSIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS role_permissions (
    role_id       UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- ============================================================
-- 5. USERS
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id                   UUID        NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    email                       VARCHAR(255) NOT NULL,
    password_hash               VARCHAR(255) NOT NULL,
    full_name                   VARCHAR(100) NOT NULL,
    phone                       VARCHAR(20),
    cnic                        VARCHAR(15),
    avatar_url                  VARCHAR(500),
    role_id                     UUID        NOT NULL REFERENCES roles(id),
    is_verified                 BOOLEAN     NOT NULL DEFAULT FALSE,
    is_active                   BOOLEAN     NOT NULL DEFAULT TRUE,
    last_login                  TIMESTAMPTZ,
    failed_login_attempts       INTEGER     NOT NULL DEFAULT 0,
    account_locked_until        TIMESTAMPTZ,
    email_verified_at           TIMESTAMPTZ,
    email_verification_token    VARCHAR(255),
    password_reset_token        VARCHAR(255),
    password_reset_token_expires TIMESTAMPTZ,
    created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (tenant_id, email)
);

-- ============================================================
-- 6. GEOGRAPHIC_ZONES
-- ============================================================
CREATE TABLE IF NOT EXISTS geographic_zones (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    province   VARCHAR(50)  NOT NULL,
    division   VARCHAR(100),
    district   VARCHAR(100) NOT NULL,
    city       VARCHAR(100) NOT NULL,
    latitude   DECIMAL(10,7),
    longitude  DECIMAL(10,7),
    UNIQUE (province, district, city)
);
CREATE INDEX IF NOT EXISTS idx_geo_province ON geographic_zones(province);
CREATE INDEX IF NOT EXISTS idx_geo_city     ON geographic_zones(city);

-- ============================================================
-- 7. CASE_AGGREGATIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS case_aggregations (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id   UUID        NOT NULL REFERENCES tenants(id),
    title       VARCHAR(255) NOT NULL,
    category    VARCHAR(50)  NOT NULL,
    description TEXT,
    status      VARCHAR(30)  NOT NULL DEFAULT 'open' CHECK (status IN ('open','active','filed','closed')),
    case_count  INTEGER      NOT NULL DEFAULT 0,
    lead_lawyer UUID REFERENCES users(id),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 8. CASES
-- ============================================================
CREATE TABLE IF NOT EXISTS cases (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id           UUID        NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    submitted_by        UUID        NOT NULL REFERENCES users(id),
    assigned_lawyer     UUID        REFERENCES users(id),
    title               VARCHAR(255) NOT NULL,
    description         TEXT        NOT NULL,
    category            VARCHAR(50)  NOT NULL,
    sub_category        VARCHAR(50),
    priority            VARCHAR(20)  NOT NULL DEFAULT 'medium' CHECK (priority IN ('low','medium','high','critical')),
    status              VARCHAR(30)  NOT NULL DEFAULT 'submitted' CHECK (status IN (
        'submitted','under_review','validated','assigned',
        'in_progress','aggregated','resolved','closed','rejected'
    )),
    location_city       VARCHAR(100),
    location_district   VARCHAR(100),
    location_province   VARCHAR(50),
    aggregation_id      UUID REFERENCES case_aggregations(id),
    meta                JSONB        NOT NULL DEFAULT '{}',
    submitted_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    resolved_at         TIMESTAMPTZ,
    updated_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_cases_tenant_id      ON cases(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cases_status         ON cases(status);
CREATE INDEX IF NOT EXISTS idx_cases_category       ON cases(category);
CREATE INDEX IF NOT EXISTS idx_cases_assigned_lawyer ON cases(assigned_lawyer);

-- ============================================================
-- 9. LAWYER_PROFILES
-- ============================================================
CREATE TABLE IF NOT EXISTS lawyer_profiles (
    user_id             UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    tenant_id           UUID        NOT NULL REFERENCES tenants(id),
    bar_license_no      VARCHAR(50),
    specialization      VARCHAR(100),
    experience_years    INTEGER     NOT NULL DEFAULT 0,
    bio                 TEXT,
    service_city        VARCHAR(100),
    service_district    VARCHAR(100),
    service_province    VARCHAR(50),
    office_latitude     DECIMAL(10,7),
    office_longitude    DECIMAL(10,7),
    max_radius_km       INTEGER     NOT NULL DEFAULT 50,
    verification_status VARCHAR(20)  NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending','verified','rejected')),
    verified_by         UUID REFERENCES users(id),
    verified_at         TIMESTAMPTZ,
    cases_handled       INTEGER     NOT NULL DEFAULT 0,
    rating              DECIMAL(3,2) NOT NULL DEFAULT 0.00
);
CREATE INDEX IF NOT EXISTS idx_lp_service_city     ON lawyer_profiles(service_city);
CREATE INDEX IF NOT EXISTS idx_lp_service_district ON lawyer_profiles(service_district);
CREATE INDEX IF NOT EXISTS idx_lp_service_province ON lawyer_profiles(service_province);

-- ============================================================
-- 10. LAWYER_SERVICE_AREAS
-- ============================================================
CREATE TABLE IF NOT EXISTS lawyer_service_areas (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lawyer_id  UUID        NOT NULL REFERENCES lawyer_profiles(user_id) ON DELETE CASCADE,
    tenant_id  UUID        NOT NULL REFERENCES tenants(id),
    city       VARCHAR(100) NOT NULL,
    district   VARCHAR(100),
    province   VARCHAR(50)  NOT NULL,
    is_primary BOOLEAN     NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_lsa_city ON lawyer_service_areas(city);

-- ============================================================
-- 11. CASE_DOCUMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS case_documents (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    case_id     UUID        NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
    tenant_id   UUID        NOT NULL REFERENCES tenants(id),
    uploaded_by UUID        NOT NULL REFERENCES users(id),
    file_name   VARCHAR(255) NOT NULL,
    file_url    VARCHAR(500) NOT NULL,
    file_type   VARCHAR(50),
    file_size   INTEGER,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 12. CASE_COMMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS case_comments (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    case_id     UUID        NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
    tenant_id   UUID        NOT NULL REFERENCES tenants(id),
    author_id   UUID        NOT NULL REFERENCES users(id),
    content     TEXT        NOT NULL,
    is_internal BOOLEAN     NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 13. NOTIFICATIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id  UUID        NOT NULL REFERENCES tenants(id),
    user_id    UUID        NOT NULL REFERENCES users(id),
    title      VARCHAR(255) NOT NULL,
    message    TEXT        NOT NULL,
    type       VARCHAR(30)  NOT NULL DEFAULT 'info',
    is_read    BOOLEAN     NOT NULL DEFAULT FALSE,
    link       VARCHAR(500),
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 14. AUDIT_LOGS
-- ============================================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id     UUID REFERENCES tenants(id),
    user_id       UUID REFERENCES users(id),
    action        VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50),
    resource_id   UUID,
    old_values    JSONB,
    new_values    JSONB,
    ip_address    VARCHAR(45),
    user_agent    TEXT,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_audit_tenant_id ON audit_logs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_audit_action    ON audit_logs(action);

-- ============================================================
-- SEED DATA — Default Tenant + Roles + Super Admin User
-- ============================================================

-- Insert default tenant
INSERT INTO tenants (id, name, slug, plan, status)
VALUES (
    '00000000-0000-0000-0000-000000000001',
    'QanoonBridge Default',
    'default',
    'premium',
    'active'
) ON CONFLICT (slug) DO NOTHING;

-- Insert system roles (linked to default tenant)
INSERT INTO roles (id, tenant_id, name, display_name, is_system) VALUES
    ('00000000-0000-0000-0001-000000000001', '00000000-0000-0000-0000-000000000001', 'super_admin', 'Super Administrator', TRUE),
    ('00000000-0000-0000-0001-000000000002', '00000000-0000-0000-0000-000000000001', 'admin',       'Administrator',       TRUE),
    ('00000000-0000-0000-0001-000000000003', '00000000-0000-0000-0000-000000000001', 'lawyer',      'Legal Practitioner',  TRUE),
    ('00000000-0000-0000-0001-000000000004', '00000000-0000-0000-0000-000000000001', 'citizen',     'Citizen',             TRUE)
ON CONFLICT DO NOTHING;

-- Insert Super Admin user
-- Password: Admin@123456  (bcrypt hash below)
INSERT INTO users (
    id, tenant_id, email, password_hash, full_name,
    role_id, is_verified, is_active
) VALUES (
    '00000000-0000-0000-0002-000000000001',
    '00000000-0000-0000-0000-000000000001',
    'admin@qanoonbridge.com',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS.iK8i',
    'Super Administrator',
    '00000000-0000-0000-0001-000000000001',
    TRUE,
    TRUE
) ON CONFLICT DO NOTHING;

-- Insert some Pakistan geographic zones
INSERT INTO geographic_zones (province, district, city, latitude, longitude) VALUES
    ('Punjab',              'Lahore',     'Lahore',     31.5204, 74.3587),
    ('Punjab',              'Rawalpindi', 'Rawalpindi',  33.6007, 73.0679),
    ('Punjab',              'Multan',     'Multan',      30.1575, 71.5249),
    ('Punjab',              'Faisalabad', 'Faisalabad',  31.4504, 73.1350),
    ('Sindh',               'Karachi',    'Karachi',     24.8607, 67.0011),
    ('Sindh',               'Hyderabad',  'Hyderabad',   25.3960, 68.3578),
    ('Khyber Pakhtunkhwa',  'Peshawar',   'Peshawar',    34.0151, 71.5249),
    ('Balochistan',         'Quetta',     'Quetta',      30.1798, 66.9750),
    ('Islamabad Capital Territory', 'Islamabad', 'Islamabad', 33.6844, 73.0479),
    ('Gilgit-Baltistan',    'Gilgit',     'Gilgit',      35.9208, 74.3087)
ON CONFLICT DO NOTHING;

-- ============================================================
-- DONE! All tables created and seed data inserted.
-- ============================================================
