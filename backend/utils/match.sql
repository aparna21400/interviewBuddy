USE major_project;

CREATE TABLE match_requests (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  requester_id BIGINT UNSIGNED NOT NULL,
  skill_id INT NOT NULL,
  level ENUM('beginner','intermediate','advanced') NOT NULL,
  preferred_time DATETIME NULL,
  status ENUM('waiting','matched','cancelled') DEFAULT 'waiting',
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  matched_at TIMESTAMP NULL,

  CONSTRAINT fk_requester
    FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE,

  CONSTRAINT fk_skill
    FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
);
select * from match_requests;
ALTER TABLE match_requests
  ADD CONSTRAINT fk_mr_interviewer
    FOREIGN KEY (interviewer_id) REFERENCES users(id) ON DELETE SET NULL,
  ADD INDEX idx_status        (status),
  ADD INDEX idx_skill_status  (skill_id, status),
  ADD INDEX idx_waiting_skill (status, skill_id);
  select * from match_requests;
