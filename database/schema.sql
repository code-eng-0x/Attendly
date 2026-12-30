CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 100),
    email VARCHAR(254) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE auth_sessions (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX auth_sessions_user_active_idx ON auth_sessions(user_id, expires_at)
    WHERE revoked_at IS NULL;

CREATE TABLE semesters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 100),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_current BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (end_date >= start_date),
    UNIQUE (user_id, id),
    UNIQUE (user_id, name)
);
CREATE UNIQUE INDEX semesters_one_current_per_user_idx
    ON semesters(user_id) WHERE is_current;

CREATE TABLE subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    semester_id UUID NOT NULL,
    name VARCHAR(120) NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 120),
    code VARCHAR(30),
    target_percentage NUMERIC(5, 2) NOT NULL DEFAULT 75
        CHECK (target_percentage > 0 AND target_percentage <= 100),
    color VARCHAR(7) NOT NULL DEFAULT '#5B6CFF'
        CHECK (color ~ '^#[0-9A-Fa-f]{6}$'),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, id),
    FOREIGN KEY (user_id, semester_id) REFERENCES semesters(user_id, id) ON DELETE RESTRICT,
    UNIQUE (user_id, semester_id, name)
);
CREATE INDEX subjects_user_semester_idx ON subjects(user_id, semester_id);

CREATE TABLE timetable_slots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL,
    day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    location VARCHAR(120),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (end_time > start_time),
    UNIQUE (user_id, id, subject_id),
    FOREIGN KEY (user_id, subject_id) REFERENCES subjects(user_id, id) ON DELETE RESTRICT
);
CREATE INDEX timetable_user_day_idx ON timetable_slots(user_id, day_of_week, start_time);

CREATE TABLE attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL,
    timetable_slot_id UUID,
    class_date DATE NOT NULL,
    status VARCHAR(10) NOT NULL CHECK (status IN ('present', 'absent', 'cancelled')),
    note VARCHAR(500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    FOREIGN KEY (user_id, subject_id) REFERENCES subjects(user_id, id) ON DELETE RESTRICT,
    FOREIGN KEY (user_id, timetable_slot_id, subject_id)
        REFERENCES timetable_slots(user_id, id, subject_id) ON DELETE RESTRICT
);
CREATE UNIQUE INDEX attendance_slot_once_per_day_idx
    ON attendance(user_id, subject_id, class_date, timetable_slot_id)
    WHERE timetable_slot_id IS NOT NULL;
CREATE UNIQUE INDEX attendance_ad_hoc_once_per_day_idx
    ON attendance(user_id, subject_id, class_date)
    WHERE timetable_slot_id IS NULL;
CREATE INDEX attendance_user_date_idx ON attendance(user_id, class_date DESC);
CREATE INDEX attendance_subject_date_idx ON attendance(user_id, subject_id, class_date DESC);

CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(160) NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 160),
    description VARCHAR(1000),
    event_type VARCHAR(20) NOT NULL
        CHECK (event_type IN ('holiday', 'exam', 'assignment', 'personal')),
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ,
    all_day BOOLEAN NOT NULL DEFAULT true,
    color VARCHAR(7) NOT NULL DEFAULT '#E9A23B'
        CHECK (color ~ '^#[0-9A-Fa-f]{6}$'),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (ends_at IS NULL OR ends_at >= starts_at)
);
CREATE INDEX events_user_starts_idx ON events(user_id, starts_at);
