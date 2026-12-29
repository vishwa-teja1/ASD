-- ASD Detection & Assistance System
-- PostgreSQL / Supabase Schema with Row-Level Security (RLS)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. User Preferences table
CREATE TABLE IF NOT EXISTS user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    text_size TEXT NOT NULL DEFAULT 'medium' CHECK (text_size IN ('small', 'medium', 'large', 'x-large')),
    theme TEXT NOT NULL DEFAULT 'light' CHECK (theme IN ('light', 'dark', 'high-contrast')),
    accessibility_settings JSONB NOT NULL DEFAULT '{"reducedMotion": false, "screenReaderHints": true}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Routines table
CREATE TABLE IF NOT EXISTS routines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    scheduled_time TEXT NOT NULL,
    icon TEXT DEFAULT 'calendar',
    completion_status BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Tasks table (sub-steps for routines or standalone tasks)
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    routine_id UUID REFERENCES routines(id) ON DELETE CASCADE,
    task_name TEXT NOT NULL,
    completion_status BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Screening Records table (stored ONLY when explicit consent is granted)
CREATE TABLE IF NOT EXISTS screening_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    consent_status BOOLEAN NOT NULL CHECK (consent_status = TRUE),
    model_version TEXT NOT NULL,
    screening_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    result_reference JSONB NOT NULL
);

-- Indexes for query performance
CREATE INDEX IF NOT EXISTS idx_routines_user_id ON routines(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_routine_id ON tasks(routine_id);
CREATE INDEX IF NOT EXISTS idx_screening_records_user_id ON screening_records(user_id);

-- Row-Level Security (RLS) Policies (for Supabase / PostgreSQL)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE routines ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE screening_records ENABLE ROW LEVEL SECURITY;

-- Users can only read/update/delete their own record
CREATE POLICY users_self_access ON users
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid());

CREATE POLICY preferences_self_access ON user_preferences
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

CREATE POLICY routines_self_access ON routines
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

CREATE POLICY tasks_self_access ON tasks
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

CREATE POLICY screening_self_access ON screening_records
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid() AND consent_status = TRUE);
