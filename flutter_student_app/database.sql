-- Create database and students table for university_db
CREATE DATABASE IF NOT EXISTS university_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE university_db;

CREATE TABLE students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(20) NOT NULL UNIQUE,
  full_name VARCHAR(100) NOT NULL,
  gender ENUM('Male', 'Female') NOT NULL,
  grade VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO students (student_id, full_name, gender, grade) VALUES
  ('S001', 'Ahmed Ali', 'Male', '4th Year'),
  ('S002', 'Amina Mohamed', 'Female', '3rd Year'),
  ('S003', 'Hassan Ismail', 'Male', '2nd Year'),
  ('S004', 'Maryam Yusuf', 'Female', '1st Year');
