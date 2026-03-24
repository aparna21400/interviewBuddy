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
