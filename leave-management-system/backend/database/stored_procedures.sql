-- ============================================================
-- AVANTEEC LEAVE MANAGEMENT SYSTEM
-- Stored Procedures / Functions
-- Run this file once in psql:
--   \i stored_procedures.sql
-- ============================================================
 
 
-- ============================================================
-- AUTH
-- ============================================================
 
CREATE OR REPLACE FUNCTION sp_get_user_by_email(p_email TEXT)
RETURNS SETOF users AS $$
BEGIN
  RETURN QUERY
    SELECT * FROM users WHERE email = p_email;
END;
$$ LANGUAGE plpgsql;
 
-- -------------------------------------------------------
 
CREATE OR REPLACE FUNCTION sp_get_manager_by_department(p_department TEXT)
RETURNS TABLE(username TEXT) AS $$
BEGIN
  RETURN QUERY
    SELECT u.username::TEXT
    FROM users u
    WHERE u.role = 'manager'
      AND u.department = p_department
    LIMIT 1;
END;
$$ LANGUAGE plpgsql;
 
 
-- ============================================================
-- USERS
-- ============================================================
 
CREATE OR REPLACE FUNCTION sp_get_all_users()
RETURNS SETOF users AS $$
BEGIN
  RETURN QUERY
    SELECT * FROM users ORDER BY created_at ASC;
END;
$$ LANGUAGE plpgsql;
 
-- -------------------------------------------------------
 
CREATE OR REPLACE FUNCTION sp_get_user_by_id(p_user_id UUID)
RETURNS SETOF users AS $$
BEGIN
  RETURN QUERY
    SELECT * FROM users WHERE user_id = p_user_id;
END;
$$ LANGUAGE plpgsql;
 
-- -------------------------------------------------------
 
CREATE OR REPLACE FUNCTION sp_get_user_by_username(p_username TEXT)
RETURNS SETOF users AS $$
BEGIN
  RETURN QUERY
    SELECT * FROM users WHERE username = p_username;
END;
$$ LANGUAGE plpgsql;
 
-- -------------------------------------------------------
 
CREATE OR REPLACE FUNCTION sp_check_user_exists(p_email TEXT, p_username TEXT)
RETURNS SETOF users AS $$
BEGIN
  RETURN QUERY
    SELECT * FROM users
    WHERE email = p_email
       OR LOWER(username) = LOWER(p_username);
END;
$$ LANGUAGE plpgsql;
 
-- -------------------------------------------------------
 
CREATE OR REPLACE FUNCTION sp_create_user(
  p_username      TEXT,
  p_email         TEXT,
  p_password_hash TEXT,
  p_role          TEXT,
  p_department    TEXT,
  p_reporting_to  TEXT
)
RETURNS SETOF users AS $$
BEGIN
  RETURN QUERY
    INSERT INTO users (username, email, password_hash, role, department, reporting_to)
    VALUES (p_username, p_email, p_password_hash, p_role, p_department, p_reporting_to)
    RETURNING *;
END;
$$ LANGUAGE plpgsql;
 
-- -------------------------------------------------------
 
CREATE OR REPLACE FUNCTION sp_update_user(
  p_user_id      UUID,
  p_username     TEXT,
  p_email        TEXT,
  p_role         TEXT,
  p_department   TEXT,
  p_reporting_to TEXT
)
RETURNS SETOF users AS $$
BEGIN
  RETURN QUERY
    UPDATE users
    SET username     = p_username,
        email        = p_email,
        role         = p_role,
        department   = p_department,
        reporting_to = p_reporting_to
    WHERE user_id = p_user_id
    RETURNING *;
END;
$$ LANGUAGE plpgsql;
 
-- -------------------------------------------------------
 
CREATE OR REPLACE PROCEDURE sp_delete_user(p_user_id UUID)
LANGUAGE plpgsql AS $$
BEGIN
  DELETE FROM users WHERE user_id = p_user_id;
END;
$$;
 
 
-- ============================================================
-- MANAGERS
-- ============================================================
 
CREATE OR REPLACE FUNCTION sp_get_all_managers()
RETURNS TABLE(user_id UUID, username TEXT, department TEXT) AS $$
BEGIN
  RETURN QUERY
    SELECT u.user_id, u.username::TEXT, u.department::TEXT
    FROM users u
    WHERE u.role = 'manager';
END;
$$ LANGUAGE plpgsql;
 
 
-- ============================================================
-- LEAVE REQUESTS
-- ============================================================
 
CREATE OR REPLACE FUNCTION sp_get_all_leave_requests(p_manager_username TEXT DEFAULT NULL)
RETURNS TABLE(
  request_id      INT,
  employee_id     UUID,
  employee_name   TEXT,
  leave_type_id   INT,
  from_date       DATE,
  to_date         DATE,
  total_days      INT,
  reason          TEXT,
  status          TEXT,
  manager_comment TEXT,
  reviewed_by     UUID,
  reviewed_at     TIMESTAMP,
  applied_at      TIMESTAMP
) AS $$
BEGIN
  IF p_manager_username IS NULL THEN
    RETURN QUERY
      SELECT lr.request_id, lr.employee_id, u.username::TEXT,
             lr.leave_type_id, lr.from_date, lr.to_date,
             lr.total_days, lr.reason::TEXT, lr.status::TEXT,
             lr.manager_comment::TEXT, lr.reviewed_by, lr.reviewed_at, lr.applied_at
      FROM leave_requests lr
      JOIN users u ON lr.employee_id = u.user_id
      ORDER BY lr.applied_at DESC;
  ELSE
    RETURN QUERY
      SELECT lr.request_id, lr.employee_id, u.username::TEXT,
             lr.leave_type_id, lr.from_date, lr.to_date,
             lr.total_days, lr.reason::TEXT, lr.status::TEXT,
             lr.manager_comment::TEXT, lr.reviewed_by, lr.reviewed_at, lr.applied_at
      FROM leave_requests lr
      JOIN users u ON lr.employee_id = u.user_id
      WHERE LOWER(u.reporting_to) = LOWER(p_manager_username)
      ORDER BY lr.applied_at DESC;
  END IF;
END;
$$ LANGUAGE plpgsql;
 
-- -------------------------------------------------------
 
CREATE OR REPLACE FUNCTION sp_get_leaves_by_employee(p_employee_id UUID)
RETURNS TABLE(
  request_id    INT,
  leave_type_id INT,
  type_name     TEXT,
  description   TEXT,
  from_date     DATE,
  to_date       DATE,
  total_days    INT,
  status        TEXT,
  applied_at    TIMESTAMP
) AS $$
BEGIN
  RETURN QUERY
    SELECT lr.request_id, lr.leave_type_id,
           lt.type_name::TEXT, lt.description::TEXT,
           lr.from_date, lr.to_date, lr.total_days,
           lr.status::TEXT, lr.applied_at
    FROM leave_requests lr
    JOIN leave_type lt ON lr.leave_type_id = lt.leave_type_id
    WHERE lr.employee_id = p_employee_id
    ORDER BY lr.applied_at DESC;
END;
$$ LANGUAGE plpgsql;
 
-- -------------------------------------------------------
 
CREATE OR REPLACE FUNCTION sp_get_leave_by_id(p_request_id INT)
RETURNS TABLE(
  request_id      INT,
  employee_id     UUID,
  leave_type_id   INT,
  type_name       TEXT,
  from_date       DATE,
  to_date         DATE,
  total_days      INT,
  reason          TEXT,
  status          TEXT,
  manager_comment TEXT,
  reviewed_by     UUID,
  reviewed_at     TIMESTAMP,
  applied_at      TIMESTAMP
) AS $$
BEGIN
  RETURN QUERY
    SELECT lr.request_id, lr.employee_id, lr.leave_type_id,
           lt.type_name::TEXT,
           lr.from_date, lr.to_date, lr.total_days,
           lr.reason::TEXT, lr.status::TEXT,
           lr.manager_comment::TEXT, lr.reviewed_by,
           lr.reviewed_at, lr.applied_at
    FROM leave_requests lr
    JOIN leave_type lt ON lr.leave_type_id = lt.leave_type_id
    WHERE lr.request_id = p_request_id;
END;
$$ LANGUAGE plpgsql;
 
-- -------------------------------------------------------
 
CREATE OR REPLACE FUNCTION sp_check_leave_overlap(
  p_employee_id UUID,
  p_from_date   DATE,
  p_to_date     DATE
)
RETURNS TABLE(has_overlap BOOLEAN) AS $$
BEGIN
  RETURN QUERY
    SELECT EXISTS (
      SELECT 1 FROM leave_requests
      WHERE employee_id = p_employee_id
        AND status IN ('pending','approved','hold')
        AND (p_from_date <= to_date AND p_to_date >= from_date)
    );
END;
$$ LANGUAGE plpgsql;
 
-- -------------------------------------------------------
 
CREATE OR REPLACE FUNCTION sp_check_leave_overlap_excluding(
  p_employee_id UUID,
  p_request_id  INT,
  p_from_date   DATE,
  p_to_date     DATE
)
RETURNS TABLE(has_overlap BOOLEAN) AS $$
BEGIN
  RETURN QUERY
    SELECT EXISTS (
      SELECT 1 FROM leave_requests
      WHERE employee_id = p_employee_id
        AND request_id  != p_request_id
        AND status IN ('pending','approved','hold')
        AND (p_from_date <= to_date AND p_to_date >= from_date)
    );
END;
$$ LANGUAGE plpgsql;
 
-- -------------------------------------------------------
 
CREATE OR REPLACE FUNCTION sp_create_leave_request(
  p_leave_type_id INT,
  p_employee_id   UUID,
  p_reviewed_by   UUID,
  p_from_date     DATE,
  p_to_date       DATE,
  p_total_days    INT,
  p_reason        TEXT
)
RETURNS SETOF leave_requests AS $$
BEGIN
  RETURN QUERY
    INSERT INTO leave_requests
      (leave_type_id, employee_id, reviewed_by, from_date, to_date, total_days, reason, status)
    VALUES
      (p_leave_type_id, p_employee_id, p_reviewed_by, p_from_date, p_to_date, p_total_days, p_reason, 'pending')
    RETURNING *;
END;
$$ LANGUAGE plpgsql;
 
-- -------------------------------------------------------
 
CREATE OR REPLACE FUNCTION sp_update_leave_request(
  p_request_id    INT,
  p_leave_type_id INT,
  p_from_date     DATE,
  p_to_date       DATE,
  p_total_days    INT,
  p_reason        TEXT
)
RETURNS SETOF leave_requests AS $$
BEGIN
  RETURN QUERY
    UPDATE leave_requests
    SET leave_type_id = p_leave_type_id,
        from_date     = p_from_date,
        to_date       = p_to_date,
        total_days    = p_total_days,
        reason        = p_reason
    WHERE request_id = p_request_id
    RETURNING *;
END;
$$ LANGUAGE plpgsql;
 
-- -------------------------------------------------------
 
CREATE OR REPLACE FUNCTION sp_update_leave_status(
  p_request_id      INT,
  p_status          TEXT,
  p_manager_comment TEXT
)
RETURNS SETOF leave_requests AS $$
BEGIN
  RETURN QUERY
    UPDATE leave_requests
    SET status          = p_status,
        manager_comment = p_manager_comment,
        reviewed_at     = NOW()
    WHERE request_id = p_request_id
    RETURNING *;
END;
$$ LANGUAGE plpgsql;
 
-- -------------------------------------------------------
 
CREATE OR REPLACE FUNCTION sp_get_notifications_by_employee(p_employee_id UUID)
RETURNS TABLE(
  id              INT,
  message         TEXT,
  sent_time       TIMESTAMP,
  manager_comment TEXT
) AS $$
BEGIN
  RETURN QUERY
    SELECT n.notification_id,
           n.message::TEXT,
           n.sent_at,
           lr.manager_comment::TEXT
    FROM notification n
    LEFT JOIN leave_requests lr ON n.request_id = lr.request_id
    WHERE n.user_id = p_employee_id
    ORDER BY n.sent_at DESC;
END;
$$ LANGUAGE plpgsql;
 
-- -------------------------------------------------------
 
CREATE OR REPLACE FUNCTION sp_get_reviewed_leaves(p_employee_id UUID)
RETURNS TABLE(
  request_id      INT,
  type_name       TEXT,
  description     TEXT,
  status          TEXT,
  manager_comment TEXT,
  reviewed_at     TIMESTAMP
) AS $$
BEGIN
  RETURN QUERY
    SELECT lr.request_id,
           lt.type_name::TEXT,
           lt.description::TEXT,
           lr.status::TEXT,
           lr.manager_comment::TEXT,
           lr.reviewed_at
    FROM leave_requests lr
    JOIN leave_type lt ON lr.leave_type_id = lt.leave_type_id
    WHERE lr.employee_id = p_employee_id
      AND lr.status IN ('approved','rejected')
    ORDER BY lr.reviewed_at DESC;
END;
$$ LANGUAGE plpgsql;
 
-- ============================================================
-- END OF FILE
-- ============================================================
 
 
-- ============================================================
-- USER PROFILES TABLE
-- ============================================================
 
CREATE TABLE IF NOT EXISTS user_profiles (
  profile_id  SERIAL    PRIMARY KEY,
  user_id     UUID      NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  full_name   TEXT,
  photo_url   TEXT,
  updated_at  TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id)
);
 
-- ============================================================
-- PROFILE STORED PROCEDURES
-- ============================================================
 
CREATE OR REPLACE FUNCTION sp_get_user_profile(p_user_id UUID)
RETURNS TABLE(
  profile_id INT,
  user_id    UUID,
  full_name  TEXT,
  photo_url  TEXT,
  updated_at TIMESTAMP
) AS $$
BEGIN
  RETURN QUERY
    SELECT up.profile_id, up.user_id, up.full_name, up.photo_url, up.updated_at
    FROM user_profiles up
    WHERE up.user_id = p_user_id;
END;
$$ LANGUAGE plpgsql;
 
-- -------------------------------------------------------
 
CREATE OR REPLACE FUNCTION sp_upsert_user_profile(
  p_user_id   UUID,
  p_full_name TEXT,
  p_photo_url TEXT
)
RETURNS TABLE(
  profile_id INT,
  user_id    UUID,
  full_name  TEXT,
  photo_url  TEXT,
  updated_at TIMESTAMP
) AS $$
BEGIN
  RETURN QUERY
    INSERT INTO user_profiles (user_id, full_name, photo_url, updated_at)
    VALUES (p_user_id, p_full_name, p_photo_url, NOW())
    ON CONFLICT (user_id) DO UPDATE
      SET full_name  = COALESCE(EXCLUDED.full_name,  user_profiles.full_name),
          photo_url  = COALESCE(EXCLUDED.photo_url,  user_profiles.photo_url),
          updated_at = NOW()
    RETURNING
      user_profiles.profile_id,
      user_profiles.user_id,
      user_profiles.full_name,
      user_profiles.photo_url,
      user_profiles.updated_at;
END;
$$ LANGUAGE plpgsql;
 
-- -------------------------------------------------------
 
CREATE OR REPLACE PROCEDURE sp_update_user_password(
  p_user_id       UUID,
  p_password_hash TEXT
)
LANGUAGE plpgsql AS $$
BEGIN
  UPDATE users SET password_hash = p_password_hash WHERE user_id = p_user_id;
END;
$$;
 
-- ============================================================
-- END OF PROFILE PROCEDURES
-- ============================================================