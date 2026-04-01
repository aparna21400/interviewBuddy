use major_project;
CREATE TABLE skills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  category VARCHAR(100) DEFAULT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
); 

INSERT INTO skills (name, slug, category) VALUES
('JavaScript', 'javascript', 'Frontend'),
('React', 'react', 'Frontend'),
('Node.js', 'nodejs', 'Backend'),
('Express.js', 'expressjs', 'Backend'),
('MySQL', 'mysql', 'Database'),
('Data Structures & Algorithms', 'dsa', 'Core CS');
select * from skills;
-- Aparna Singh (id=4) ko JavaScript + React - can interview
INSERT INTO user_skills (user_id, skill_id, level) VALUES 
(4, 1, 'can_interview'), 
(4, 2, 'can_interview');

-- Rahul Sharma (id=5) ko Node.js + Express
INSERT INTO user_skills (user_id, skill_id, level) VALUES 
(5, 3, 'can_interview'), 
(5, 4, 'want_practice');

-- Priya Mehta (id=6) ko DSA
INSERT INTO user_skills (user_id, skill_id, level) VALUES 
(6, 6, 'can_interview');

-- Arjun Verma (id=7) ko MySQL + DSA
INSERT INTO user_skills (user_id, skill_id, level) VALUES 
(7, 5, 'can_interview'), 
(7, 6, 'want_practice');

SELECT * FROM user_skills;