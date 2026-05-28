ALTER TABLE `users` RENAME COLUMN `can_guide` TO `can_host`;
ALTER TABLE `events` RENAME COLUMN `guide_user_id` TO `host_user_id`;
ALTER TABLE `recurrence_series` RENAME COLUMN `guide_user_id` TO `host_user_id`;
