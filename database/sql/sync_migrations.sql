-- 기존 테이블이 있을 때 migrations 테이블 동기화
-- 서버에서: mysql -u blogtour-site02 -p blogtour-site02 < database/sql/sync_migrations.sql

INSERT IGNORE INTO migrations (migration, batch) VALUES
('2024_01_01_000001_create_users_table', 1),
('2024_01_01_000002_create_projects_table', 1),
('2024_01_01_000003_create_project_versions_table', 1),
('2024_01_01_000004_create_assets_table', 1),
('2024_01_01_000005_create_export_histories_table', 1),
('2024_01_01_000006_create_workspaces_table', 1),
('2024_01_01_000007_create_workspace_members_table', 1),
('2024_01_01_000008_add_workspace_id_to_projects_table', 1),
('2024_01_01_000009_create_workspace_invitations_table', 1);
