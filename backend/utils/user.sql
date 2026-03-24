USE major_project;
CREATE TABLE users(
id INT AUTO_INCREMENT PRIMARY KEY,
name VARCHAR(100),
email VARCHAR(100) UNIQUE,
passwordd VARCHAR(255),
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE users
MODIFY id BIGINT UNSIGNED AUTO_INCREMENT,
MODIFY name VARCHAR(100) NOT NULL,
MODIFY email VARCHAR(150) NOT NULL,
CHANGE passwordd password VARCHAR(255) NOT NULL,
ADD COLUMN rating DECIMAL(3,2) NOT NULL DEFAULT 0.00,
ADD COLUMN credits INT UNSIGNED NOT NULL DEFAULT 5,
ADD COLUMN streak INT UNSIGNED NOT NULL DEFAULT 0,
ADD COLUMN last_active_date DATE NULL,

 ADD COLUMN updated_at TIMESTAMP NOT NULL
    DEFAULT CURRENT_TIMESTAMP 
    ON UPDATE CURRENT_TIMESTAMP;

ALTER TABLE users
  ADD COLUMN college VARCHAR(150),
  ADD COLUMN year_of_study INT,
  ADD COLUMN linkedin_url VARCHAR(255);
  select * from users;
ALTER TABLE users ADD COLUMN firebase_uid VARCHAR(128) UNIQUE;
ALTER TABLE users
    ADD COLUMN firebase_uid     VARCHAR(128) UNIQUE NOT NULL,
    ADD COLUMN notif_reminders  TINYINT(1)   NOT NULL DEFAULT 1,
    ADD COLUMN notif_requests   TINYINT(1)   NOT NULL DEFAULT 1,
    ADD COLUMN notif_ratings    TINYINT(1)   NOT NULL DEFAULT 1,
    ADD COLUMN timezone         VARCHAR(60)  NOT NULL DEFAULT 'India Standard Time (IST)',
    ADD COLUMN language         VARCHAR(30)  NOT NULL DEFAULT 'English',
    ADD COLUMN session_duration VARCHAR(20)  NOT NULL DEFAULT '60 minutes',
    ADD COLUMN is_active        TINYINT(1)   NOT NULL DEFAULT 1,
    ADD COLUMN deactivated_at   DATETIME     DEFAULT NULL;
CREATE INDEX idx_users_firebase_uid ON users(firebase_uid);
select * from users;

-- Add Google Calendar integration columns
ALTER TABLE users
ADD COLUMN google_access_token TEXT,
ADD COLUMN google_refresh_token TEXT,
ADD COLUMN google_calendar_connected TINYINT(1) NOT NULL DEFAULT 0;