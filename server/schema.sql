-- 회원가입 / 로그인 테이블 (MySQL)
CREATE DATABASE IF NOT EXISTS auth_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE auth_db;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  userid VARCHAR(50) NOT NULL UNIQUE,      -- 로그인용 아이디
  password_hash VARCHAR(255) NOT NULL,     -- 암호화된 비밀번호
  name VARCHAR(50) NOT NULL,               -- 본인 확인용 이름
  email VARCHAR(255) NOT NULL UNIQUE,      -- 이메일
  nickname VARCHAR(30) NOT NULL UNIQUE,    -- 게임 내 닉네임
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
