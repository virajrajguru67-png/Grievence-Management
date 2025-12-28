-- Fix phpMyAdmin permissions issue
-- Run this as root user in MySQL

-- Grant permissions to pma user for phpMyAdmin configuration tables
GRANT SELECT, INSERT, UPDATE, DELETE ON `phpmyadmin`.* TO 'pma'@'localhost';

-- If pma user doesn't exist, create it first:
-- CREATE USER 'pma'@'localhost' IDENTIFIED BY '';
-- GRANT USAGE ON *.* TO 'pma'@'localhost' REQUIRE NONE WITH MAX_QUERIES_PER_HOUR 0 MAX_CONNECTIONS_PER_HOUR 0 MAX_UPDATES_PER_HOUR 0 MAX_USER_CONNECTIONS 0;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON `phpmyadmin`.* TO 'pma'@'localhost';

FLUSH PRIVILEGES;

