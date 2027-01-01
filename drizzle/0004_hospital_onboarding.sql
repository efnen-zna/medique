ALTER TABLE "hospitals" ADD COLUMN "city" text;--> statement-breakpoint
ALTER TABLE "hospitals" ADD COLUMN "state" text;--> statement-breakpoint
ALTER TABLE "hospitals" ADD COLUMN "phone" text;--> statement-breakpoint
ALTER TABLE "hospitals" ADD COLUMN "email" text;--> statement-breakpoint
ALTER TABLE "hospitals" ADD COLUMN "registration_number" text;--> statement-breakpoint
ALTER TABLE "hospitals" ADD COLUMN "active" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "hospitals" ADD COLUMN "version" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "hospitals" ADD CONSTRAINT "hospitals_registration_number_unique" UNIQUE("registration_number");