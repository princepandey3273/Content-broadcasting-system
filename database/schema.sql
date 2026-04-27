CREATE DATABASE IF NOT EXISTS content_broadcasting CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE content_broadcasting;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('principal', 'teacher') NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS contents (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  description TEXT NULL,
  subject VARCHAR(80) NOT NULL,
  file_path VARCHAR(255) NOT NULL,
  file_type VARCHAR(80) NOT NULL,
  file_size INT UNSIGNED NOT NULL,
  uploaded_by BIGINT UNSIGNED NOT NULL,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  rejection_reason TEXT NULL,
  approved_by BIGINT UNSIGNED NULL,
  approved_at TIMESTAMP NULL,
  start_time DATETIME NULL,
  end_time DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_contents_uploaded_by FOREIGN KEY (uploaded_by) REFERENCES users(id),
  CONSTRAINT fk_contents_approved_by FOREIGN KEY (approved_by) REFERENCES users(id),
  INDEX idx_contents_live (uploaded_by, status, subject, start_time, end_time),
  INDEX idx_contents_status (status)
);

CREATE TABLE IF NOT EXISTS content_slots (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  subject VARCHAR(80) NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS content_schedules (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  content_id BIGINT UNSIGNED NOT NULL UNIQUE,
  slot_id BIGINT UNSIGNED NOT NULL,
  rotation_order INT UNSIGNED NOT NULL,
  duration_minutes INT UNSIGNED NOT NULL DEFAULT 5,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_schedules_content FOREIGN KEY (content_id) REFERENCES contents(id) ON DELETE CASCADE,
  CONSTRAINT fk_schedules_slot FOREIGN KEY (slot_id) REFERENCES content_slots(id) ON DELETE CASCADE,
  INDEX idx_schedules_slot_order (slot_id, rotation_order)
);