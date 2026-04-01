USE major_project;
CREATE TABLE interviews(
id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
requester_id BIGINT UNSIGNED NOT NULL,
interviewer_id BIGINT UNSIGNED NOT NULL,
skill VARCHAR(100) NOT NULL,
level ENUM('beginner','intermediate','advanced') NOT NULL,
status ENUM(
'requested',
'accepted',
'scheduled',
'in_progress',
'completed',
'cancelled',
'rejected'
) NOT NULL DEFAULT 'requested',
scheduled_time DATETIME NULL,
completed_at DATETIME NULL,
duration INT UNSIGNED NULL,
prep_progress INT UNSIGNED DEFAULT 0,
meet_link varchar(255) NULL,
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
CONSTRAINT fk_requester
FOREIGN KEY (requester_id)
REFERENCES users(id)
ON DELETE CASCADE,
CONSTRAINT fk_interviewer
FOREIGN KEY (interviewer_id)
REFERENCES users(id)
ON DELETE CASCADE
);ALTER TABLE interviews ADD COLUMN google_event_id VARCHAR(255);
DESCRIBE interviews;
ALTER TABLE interviews 
  ADD CONSTRAINT fk_interviews_skill 
    FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE SET NULL;
