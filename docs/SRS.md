# Attendly — Software Requirements Specification

## 1. Purpose and scope

Attendly is a responsive web application that helps college students organize semesters, subjects, weekly classes, attendance, and academic events. The MVP provides per-account data isolation and an attendance planner; it is not an official institution attendance system.

## 2. Users

The MVP has one user role: an authenticated student. Each student can view and manage only their own records.

## 3. Functional requirements

- **Accounts:** Register, log in, inspect the current account, and log out. Passwords are hashed; API routes that expose personal data require a valid session.
- **Semesters and subjects:** Create, list, edit, and delete semesters and subjects. Each subject belongs to one of the user's semesters and has a target percentage, color, and optional code.
- **Timetable:** Maintain recurring weekly class slots (day, start/end time, subject, optional location).
- **Attendance:** Record Present, Absent, or Cancelled for a class date and optional timetable slot; edit and list records and view per-subject totals. A class slot can only be recorded once per date; an ad-hoc record can only be recorded once per subject/date. Cancelled classes do not count as conducted.
- **Calculations:** Report attendance percentage, additional consecutive classes needed to meet target, and safe future absences. Reject invalid counts and targets; explicitly handle no classes and an unattainable 100% target.
- **Academic events:** Create, list, edit, and delete holidays, exams, assignment deadlines, and personal events with date/time and all-day support.
- **Dashboard support:** Provide a single authenticated summary of attendance, subject-level summaries, today's timetable, attendance warnings, and upcoming events.
- **Account settings:** Read/update the display name and change the account password.

## 4. Non-functional requirements

- Use PostgreSQL foreign keys, checks, indexes, and user-scoped composite relationships to preserve data integrity and isolation.
- Use parameterized SQL for every database operation; never return password hashes.
- Validate request bodies and parameters, return consistent JSON errors, and avoid exposing internal exception details.
- Require HTTPS in production; keep database credentials and signing secrets in environment variables.
- Support modern desktop and mobile browsers with accessible forms and clear loading/error states.

## 5. MVP exclusions

Email verification, password reset email, push notifications, institution/teacher accounts, automated timetable attendance, PDF reports, calendar-provider synchronization, and AI predictions are future work.

## 6. API conventions

The API is rooted at `/api`. JSON request and response bodies use camelCase. Authenticated requests send `Authorization: Bearer <token>`. Dates use ISO `YYYY-MM-DD`; times use `HH:mm`. Errors use `{ "error": { "code": "...", "message": "..." } }`.

The MVP classifies a deficit requiring at most two consecutive attended classes as `warning`, a larger deficit (or no recorded classes) as `below_target`, a met target with at most one safe absence as `target_achieved`, and a larger buffer as `safe`. Cancelled records are excluded from both the numerator and denominator.

## 7. Acceptance criteria

An account can be created and authenticated; two accounts cannot read or modify each other's records; CRUD works for semesters, subjects, timetable slots, attendance, and events; duplicates and invalid values are rejected; cancelled classes are excluded from calculations; and the dashboard summary and calculation edge cases return correct results.
