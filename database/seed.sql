USE content_broadcasting;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE content_schedules;
TRUNCATE TABLE content_slots;
TRUNCATE TABLE contents;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- Password for all users is: password123
INSERT INTO users (id, name, email, password_hash, role) VALUES
(1, 'Principal Skinner', 'principal@school.edu', '$2b$10$bN8OBe331PbmBGJil.9cDOoMN.VeFN.6IDQWhKb2I1L3Q7.5f8m5y', 'principal'),
(2, 'Edna Krabappel', 'edna@school.edu', '$2b$10$bN8OBe331PbmBGJil.9cDOoMN.VeFN.6IDQWhKb2I1L3Q7.5f8m5y', 'teacher'),
(3, 'Dewey Largo', 'dewey@school.edu', '$2b$10$bN8OBe331PbmBGJil.9cDOoMN.VeFN.6IDQWhKb2I1L3Q7.5f8m5y', 'teacher');

INSERT INTO contents (id, title, description, subject, file_path, file_type, file_size, uploaded_by, status, rejection_reason, approved_by, approved_at, start_time, end_time) VALUES
(1, 'Math Basics: Algebra', 'Introduction to Algebra', 'maths', 'uploads/demo-math.jpg', 'image/jpeg', 150000, 2, 'approved', NULL, 1, UTC_TIMESTAMP(), UTC_TIMESTAMP(), DATE_ADD(UTC_TIMESTAMP(), INTERVAL 30 DAY)),
(2, 'Science: The Solar System', 'Visual guide to planets', 'science', 'uploads/demo-science.jpg', 'image/jpeg', 200000, 2, 'pending', NULL, NULL, NULL, UTC_TIMESTAMP(), DATE_ADD(UTC_TIMESTAMP(), INTERVAL 30 DAY)),
(3, 'Music: Notes and Scales', 'Learn the basics of reading music', 'music', 'uploads/demo-music.jpg', 'image/jpeg', 180000, 3, 'rejected', 'Image is too blurry, please re-upload a higher quality version.', 1, UTC_TIMESTAMP(), NULL, NULL),
(4, 'Math Advanced: Calculus', 'Limits and derivatives', 'maths', 'uploads/demo-calc.jpg', 'image/jpeg', 170000, 2, 'approved', NULL, 1, UTC_TIMESTAMP(), UTC_TIMESTAMP(), DATE_ADD(UTC_TIMESTAMP(), INTERVAL 30 DAY));

INSERT INTO content_slots (id, subject) VALUES
(1, 'maths'),
(2, 'science');

INSERT INTO content_schedules (id, content_id, slot_id, rotation_order, duration_minutes) VALUES
(1, 1, 1, 1, 5),
(2, 4, 1, 2, 5);
