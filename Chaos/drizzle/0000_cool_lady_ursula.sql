CREATE TABLE `rooms` (
	`code` text PRIMARY KEY NOT NULL,
	`rev` integer NOT NULL,
	`touched` integer NOT NULL,
	`data` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `stale` ON `rooms` (`touched`);