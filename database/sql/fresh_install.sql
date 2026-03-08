-- DB 테이블 전체 삭제 후 신규 생성용
-- 사용: mysql -u blogtour-site02 -p blogtour-site02 < database/sql/fresh_install.sql
-- 실행 후: php artisan migrate --force

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `workspace_invitations`;
DROP TABLE IF EXISTS `workspace_members`;
DROP TABLE IF EXISTS `export_histories`;
DROP TABLE IF EXISTS `project_versions`;
DROP TABLE IF EXISTS `assets`;
DROP TABLE IF EXISTS `projects`;
DROP TABLE IF EXISTS `workspaces`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `migrations`;

SET FOREIGN_KEY_CHECKS = 1;
