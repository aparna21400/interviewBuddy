USE major_project;
DROP TABLE IF EXISTS credit_transcations;

CREATE TABLE IF NOT EXISTS credit_transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_email VARCHAR(150) NOT NULL,
  amount INT NOT NULL,
  type ENUM('purchase', 'deduct', 'earn') NOT NULL,
  description VARCHAR(255),
  match_id INT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);