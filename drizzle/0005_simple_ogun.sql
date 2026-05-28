ALTER TABLE `events` ADD `guide_user_id` text REFERENCES users(id);--> statement-breakpoint
CREATE INDEX `events_guide_idx` ON `events` (`guide_user_id`);--> statement-breakpoint
ALTER TABLE `recurrence_series` ADD `guide_user_id` text REFERENCES users(id);--> statement-breakpoint
CREATE INDEX `series_guide_idx` ON `recurrence_series` (`guide_user_id`);--> statement-breakpoint
ALTER TABLE `users` ADD `can_guide` integer DEFAULT false NOT NULL;