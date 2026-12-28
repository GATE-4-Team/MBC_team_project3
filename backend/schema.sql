CREATE DATABASE IF NOT EXISTS auth_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE auth_db;

-- 1. 회원 정보 테이블 (로그인/회원가입 + 관리자 권한)
CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  userid VARCHAR(50) NOT NULL UNIQUE,      -- 로그인용 아이디
  password_hash VARCHAR(255) NOT NULL,     -- 암호화된 비밀번호
  name VARCHAR(50) NOT NULL,               -- 본인 확인용 실제 이름
  email VARCHAR(255) NOT NULL UNIQUE,      -- 이메일
  nickname VARCHAR(30) NOT NULL UNIQUE,    -- 게임 내 닉네임
  role VARCHAR(20) NOT NULL DEFAULT 'user', -- 권한 ('user' 일반, 'admin' 관리자)
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. 방 마스터 테이블 (room 1~4 정보 관리)
CREATE TABLE IF NOT EXISTS rooms (
  room_code TINYINT UNSIGNED PRIMARY KEY,  -- 방 번호 (1~4)
  title VARCHAR(100) NOT NULL,             -- 방 이름
  is_active TINYINT(1) NOT NULL DEFAULT 1  -- 0: 개발중, 1: 오픈
);

-- 기본 방 데이터 넣기 (이미 있으면 무시)
INSERT IGNORE INTO rooms (room_code, title, is_active) VALUES
(1, 'Room 1', 1),
(2, 'Room 2', 1),
(3, 'Room 3', 1),
(4, 'Room 4', 1);

-- 3. 방 중간 저장 테이블 (기존 backend/saves.py 와 동일한 정의)
CREATE TABLE IF NOT EXISTS game_saves (
  user_id BIGINT UNSIGNED NOT NULL,
  room TINYINT UNSIGNED NOT NULL,          -- 방 번호 1~4
  data MEDIUMTEXT NOT NULL,                -- 판 정보 JSON (쓴 시간·힌트·게임 상태)
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, room),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (room) REFERENCES rooms(room_code) ON DELETE CASCADE
);

-- 4. 클리어 점수 / 별점 기록 테이블 (records.js 의 esc_records 대체 -> 랭킹 산출용)
CREATE TABLE IF NOT EXISTS room_score_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  room TINYINT UNSIGNED NOT NULL,          -- 방 번호 1~4
  score INT NOT NULL DEFAULT 0,            -- 점수
  stars TINYINT UNSIGNED NOT NULL DEFAULT 1, -- 별점 (1~3)
  score_version TINYINT UNSIGNED NOT NULL DEFAULT 2, -- 점수 공식 버전 (SCORE_V)
  clear_time_sec INT DEFAULT NULL,         -- 클리어 소요 시간(초)
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (room) REFERENCES rooms(room_code) ON DELETE CASCADE
);

-- 5. 본 결말 기록 테이블 (records.js 의 esc_endings 대체)
CREATE TABLE IF NOT EXISTS user_endings (
  user_id BIGINT UNSIGNED NOT NULL,
  room TINYINT UNSIGNED NOT NULL,          -- 방 번호 1~4
  ending_id VARCHAR(80) NOT NULL,          -- 결말 ID (예: 'true', 'fail')
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, room, ending_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (room) REFERENCES rooms(room_code) ON DELETE CASCADE
);

-- 6. 프로필 사진 테이블 (backend/auth.py 와 동일한 정의, 없으면 서버가 스스로 만듦)
CREATE TABLE IF NOT EXISTS user_photos (
  user_id BIGINT UNSIGNED PRIMARY KEY,
  photo MEDIUMTEXT NOT NULL,               -- 160x160 JPEG (data:image/jpeg;base64,...)
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 7. 컴퓨터용 게임 로그인 (backend/game.py 와 동일한 정의, 없으면 서버가 스스로 만듦)
CREATE TABLE IF NOT EXISTS game_tokens (
  token_hash CHAR(64) PRIMARY KEY,         -- 토큰은 해시만 저장
  user_id BIGINT UNSIGNED NOT NULL,
  expires_at DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 8. 컴퓨터용 게임이 보낸 판 (같은 판의 점수를 두 번 저장하지 않게)
CREATE TABLE IF NOT EXISTS game_runs (
  user_id BIGINT UNSIGNED NOT NULL,
  run_id VARCHAR(40) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, run_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 9. 컴퓨터용 게임을 웹에서 한 사람의 진행 상황 (다음에 이어서)
CREATE TABLE IF NOT EXISTS game_progress (
  user_id BIGINT UNSIGNED PRIMARY KEY,
  data MEDIUMTEXT NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 10. 로그인 기록 (backend/logs.py 와 동일한 정의, 없으면 서버가 스스로 만듦. 관리자 화면용)
CREATE TABLE IF NOT EXISTS login_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  kind VARCHAR(10) NOT NULL,               -- signup 가입, login 로그인, game 컴퓨터용 게임 연결
  device VARCHAR(10) NOT NULL,             -- pc, phone, game
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX (created_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 11. 플레이 기록 (한 판에 한 줄)
CREATE TABLE IF NOT EXISTS play_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  room TINYINT UNSIGNED NOT NULL,          -- 방 번호 1~4
  run_id VARCHAR(40) NOT NULL,             -- 판 번호
  source VARCHAR(10) NOT NULL,             -- lobby 로비 방, web 웹에서 바로 하기, pc 내려받은 게임, app 휴대폰 앱
  place VARCHAR(40) NOT NULL DEFAULT '',   -- 2번 방: 지금 있는 맵
  seconds INT NOT NULL DEFAULT 0,          -- 한 시간(초)
  result VARCHAR(10) NOT NULL DEFAULT 'playing', -- playing, clear, fail
  score INT DEFAULT NULL,
  started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY (user_id, room, run_id),
  INDEX (last_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 12. 로그인 유지 (backend/auth.py 와 동일한 정의, 없으면 서버가 스스로 만듦)
CREATE TABLE IF NOT EXISTS login_sessions (
  sid_hash CHAR(64) PRIMARY KEY,           -- 쿠키 값은 해시만 저장
  user_id BIGINT UNSIGNED NOT NULL,
  expires_at DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
