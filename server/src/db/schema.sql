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

CREATE TABLE IF NOT EXISTS watchlist_items (
  browser_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  release_id BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (browser_id, release_id),
  INDEX idx_watchlist_release (release_id),
  CONSTRAINT fk_watchlist_release
    FOREIGN KEY (release_id) REFERENCES releases(id)
    ON DELETE CASCADE
);
