CREATE DATABASE IF NOT EXISTS saferoute CHARACTER SET utf8mb4;
USE saferoute;
CREATE TABLE response_units (
  id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL,
  area VARCHAR(100) NOT NULL DEFAULT '', active TINYINT(1) NOT NULL DEFAULT 1);
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE, password_hash VARCHAR(255) NOT NULL,
  role ENUM('resident','operator','supervisor','unit','admin') NOT NULL DEFAULT 'resident',
  unit_id INT NULL, FOREIGN KEY (unit_id) REFERENCES response_units(id));
CREATE TABLE incident_reports (
  id INT AUTO_INCREMENT PRIMARY KEY, ref VARCHAR(24) NOT NULL UNIQUE,
  user_id INT NOT NULL, category VARCHAR(50) NOT NULL, description TEXT NOT NULL,
  location VARCHAR(255) NOT NULL, occurred_at DATETIME NULL,
  status ENUM('Submitted','Under Review','Verified','Assigned','In Progress','Resolved','Closed') NOT NULL DEFAULT 'Submitted',
  priority ENUM('Low','Medium','High','Critical') NULL, unit_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id), FOREIGN KEY (unit_id) REFERENCES response_units(id));
CREATE TABLE incident_updates (
  id INT AUTO_INCREMENT PRIMARY KEY, report_id INT NOT NULL, user_id INT NOT NULL,
  old_status VARCHAR(20) NULL, new_status VARCHAR(20) NOT NULL, note VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES incident_reports(id), FOREIGN KEY (user_id) REFERENCES users(id));
CREATE TABLE assignments (
  id INT AUTO_INCREMENT PRIMARY KEY, report_id INT NOT NULL, unit_id INT NOT NULL,
  assigned_by INT NOT NULL, assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES incident_reports(id), FOREIGN KEY (unit_id) REFERENCES response_units(id),
  FOREIGN KEY (assigned_by) REFERENCES users(id));
CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, report_id INT NOT NULL,
  channel VARCHAR(20) NOT NULL DEFAULT 'in-app', message VARCHAR(255) NOT NULL,
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, delivery_status VARCHAR(20) NOT NULL DEFAULT 'sent',
  FOREIGN KEY (user_id) REFERENCES users(id), FOREIGN KEY (report_id) REFERENCES incident_reports(id));
INSERT INTO response_units (name, area) VALUES ('Fire & Rescue Unit','Central'),('Campus Security','North campus'),('Medical Response','All areas');
