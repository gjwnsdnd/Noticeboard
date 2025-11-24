create database noticeboard DEFAULT CHARACTER SET utf8 COLLATE utf8_general_ci;

DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS posts;

-- Create the users table
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    user_name VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- (todos table removed)

-- Create the posts table for bulletin boards
CREATE TABLE posts (
    post_id INT AUTO_INCREMENT PRIMARY KEY,
    board_type ENUM('free','notice') NOT NULL DEFAULT 'free',
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    user_id INT NULL,
    views INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL
);

-- Insert sample data
-- Note: Passwords are in plaintext as requested.

-- Insert admin user
INSERT INTO users (email, user_name, password) VALUES ('admin@example.com', 'Admin User', 'adminpass');

-- Insert regular users
INSERT INTO users (email, user_name, password) VALUES ('user1@example.com', 'Test User One', 'password');
INSERT INTO users (email, user_name, password) VALUES ('user2@example.com', 'Test User Two', 'password');

-- (todos sample data removed)

-- Sample posts
INSERT INTO posts (board_type, title, content, user_id) VALUES ('free','환영합니다','자유게시판에 오신 것을 환영합니다',2);
INSERT INTO posts (board_type, title, content, user_id) VALUES ('notice','사이트 공지','서비스 점검 안내: 금일 22시~23시',1);


## 권한 부여
CREATE USER 'todouser'@'X.X.X.X' IDENTIFIED BY '비밀번호';
GRANT ALL PRIVILEGES ON *.* TO 'todouser'@'X.X.X.X' WITH GRANT OPTION;
FLUSH PRIVILEGES;
