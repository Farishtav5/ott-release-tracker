CREATE DATABASE IF NOT EXISTS ott_release_tracker
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ott_release_tracker;

CREATE TABLE IF NOT EXISTS releases (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  image_url VARCHAR(2048) NOT NULL,
  release_date DATE NOT NULL,
  genre VARCHAR(100) NOT NULL,
  platform VARCHAR(100) NOT NULL,
  content_type ENUM('Movie', 'Series', 'Album') NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_releases_date (release_date),
  INDEX idx_releases_platform (platform),
  INDEX idx_releases_genre (genre),
  INDEX idx_releases_title (title)
);
