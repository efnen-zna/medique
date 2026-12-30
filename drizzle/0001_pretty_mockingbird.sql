CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"password" varchar(255) NOT NULL,
	"role" varchar(50) DEFAULT 'patient' NOT NULL,
	"phone" varchar(20),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "doctors" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"specialization" varchar(255) NOT NULL,
	"license_number" varchar(100) NOT NULL,
	"department" varchar(255),
	"is_available" varchar(10) DEFAULT 'true',
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "doctors_user_id_unique" UNIQUE("user_id"),
	CONSTRAINT "doctors_license_number_unique" UNIQUE("license_number")
);
--> statement-breakpoint
CREATE TABLE "departments" (
	"id" serial PRIMARY KEY NOT NULL,
	"hospital_id" integer NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "departments_hospital_id_id_unique" UNIQUE("hospital_id","id"),
	CONSTRAINT "departments_hospital_id_name_unique" UNIQUE("hospital_id","name")
);
--> statement-breakpoint
CREATE TABLE "hospitals" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"address" text,
	"reminder_at" integer DEFAULT 5 NOT NULL,
	CONSTRAINT "hospitals_slug_unique" UNIQUE("slug"),
	CONSTRAINT "positive_threshold" CHECK ("hospitals"."reminder_at">0)
);
--> statement-breakpoint
CREATE TABLE "hospital_members" (
	"hospital_id" integer NOT NULL,
	"user_id" integer NOT NULL,
	"role" text NOT NULL,
	CONSTRAINT "hospital_members_hospital_id_user_id_unique" UNIQUE("hospital_id","user_id"),
	CONSTRAINT "staff_role" CHECK ("hospital_members"."role" in ('hospital_admin','doctor'))
);
--> statement-breakpoint
CREATE TABLE "op_sessions" (
	"id" serial PRIMARY KEY NOT NULL,
	"hospital_id" integer NOT NULL,
	"doctor_id" integer NOT NULL,
	"department_id" integer NOT NULL,
	"room" text NOT NULL,
	"day" date NOT NULL,
	"starts_at" time NOT NULL,
	"ends_at" time NOT NULL,
	"fee_paise" integer NOT NULL,
	"prefix" text NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	CONSTRAINT "op_sessions_hospital_id_id_unique" UNIQUE("hospital_id","id"),
	CONSTRAINT "op_sessions_hospital_id_day_prefix_unique" UNIQUE("hospital_id","day","prefix"),
	CONSTRAINT "session_details" CHECK ("op_sessions"."starts_at"<"op_sessions"."ends_at" and "op_sessions"."fee_paise">=0 and "op_sessions"."status" in ('open','break','closed'))
);
--> statement-breakpoint
CREATE TABLE "queue_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"ticket_id" integer NOT NULL,
	"action" text NOT NULL,
	"position" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sms_notifications" (
	"id" serial PRIMARY KEY NOT NULL,
	"ticket_id" integer NOT NULL,
	"kind" text NOT NULL,
	"language" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sms_notifications_ticket_id_kind_unique" UNIQUE("ticket_id","kind"),
	CONSTRAINT "sms_kind" CHECK ("sms_notifications"."kind" in ('confirmation','reminder'))
);
--> statement-breakpoint
CREATE TABLE "op_tickets" (
	"id" serial PRIMARY KEY NOT NULL,
	"hospital_id" integer NOT NULL,
	"patient_id" integer NOT NULL,
	"session_id" integer NOT NULL,
	"registered_by" integer NOT NULL,
	"token" integer NOT NULL,
	"position" integer NOT NULL,
	"status" text DEFAULT 'waiting' NOT NULL,
	"fee_paise" integer NOT NULL,
	"payment_method" text,
	"paid_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "op_tickets_session_id_token_unique" UNIQUE("session_id","token"),
	CONSTRAINT "ticket_values" CHECK ("op_tickets"."token">0 and "op_tickets"."position">0 and "op_tickets"."fee_paise">=0 and "op_tickets"."status" in ('waiting','called','consulting','missed','completed','cancelled') and ("op_tickets"."payment_method" is null or "op_tickets"."payment_method" in ('cash','upi','card')) and ("op_tickets"."payment_method" is null)=("op_tickets"."paid_at" is null))
);
--> statement-breakpoint
ALTER TABLE "patients" ALTER COLUMN "phone" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "patients" ADD COLUMN "hospital_id" integer;--> statement-breakpoint
ALTER TABLE "patients" ADD COLUMN "language" varchar(10) DEFAULT 'en';--> statement-breakpoint
ALTER TABLE "patients" ADD COLUMN "email" varchar(255);--> statement-breakpoint
ALTER TABLE "patients" ADD COLUMN "age" integer;--> statement-breakpoint
ALTER TABLE "patients" ADD COLUMN "gender" varchar(20);--> statement-breakpoint
ALTER TABLE "patients" ADD COLUMN "address" varchar(500);--> statement-breakpoint
ALTER TABLE "queue" ADD COLUMN "doctor_id" integer;--> statement-breakpoint
ALTER TABLE "queue" ADD COLUMN "priority" varchar(20) DEFAULT 'normal';--> statement-breakpoint
ALTER TABLE "queue" ADD COLUMN "notes" varchar(500);--> statement-breakpoint
ALTER TABLE "queue" ADD COLUMN "updated_at" timestamp DEFAULT now();--> statement-breakpoint
ALTER TABLE "doctors" ADD CONSTRAINT "doctors_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "departments" ADD CONSTRAINT "departments_hospital_id_hospitals_id_fk" FOREIGN KEY ("hospital_id") REFERENCES "public"."hospitals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hospital_members" ADD CONSTRAINT "hospital_members_hospital_id_hospitals_id_fk" FOREIGN KEY ("hospital_id") REFERENCES "public"."hospitals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hospital_members" ADD CONSTRAINT "hospital_members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "op_sessions" ADD CONSTRAINT "op_sessions_hospital_id_doctor_id_hospital_members_hospital_id_user_id_fk" FOREIGN KEY ("hospital_id","doctor_id") REFERENCES "public"."hospital_members"("hospital_id","user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "op_sessions" ADD CONSTRAINT "op_sessions_hospital_id_department_id_departments_hospital_id_id_fk" FOREIGN KEY ("hospital_id","department_id") REFERENCES "public"."departments"("hospital_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "queue_events" ADD CONSTRAINT "queue_events_ticket_id_op_tickets_id_fk" FOREIGN KEY ("ticket_id") REFERENCES "public"."op_tickets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sms_notifications" ADD CONSTRAINT "sms_notifications_ticket_id_op_tickets_id_fk" FOREIGN KEY ("ticket_id") REFERENCES "public"."op_tickets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "op_tickets" ADD CONSTRAINT "op_tickets_hospital_id_session_id_op_sessions_hospital_id_id_fk" FOREIGN KEY ("hospital_id","session_id") REFERENCES "public"."op_sessions"("hospital_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "patients" ADD CONSTRAINT "patients_hospital_id_id_unique" UNIQUE("hospital_id","id");--> statement-breakpoint
ALTER TABLE "op_tickets" ADD CONSTRAINT "op_tickets_hospital_id_patient_id_patients_hospital_id_id_fk" FOREIGN KEY ("hospital_id","patient_id") REFERENCES "public"."patients"("hospital_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "op_tickets" ADD CONSTRAINT "op_tickets_hospital_id_registered_by_hospital_members_hospital_id_user_id_fk" FOREIGN KEY ("hospital_id","registered_by") REFERENCES "public"."hospital_members"("hospital_id","user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "queue_order" ON "op_tickets" USING btree ("session_id","status","position");--> statement-breakpoint
CREATE UNIQUE INDEX "one_consultation" ON "op_tickets" USING btree ("session_id") WHERE "op_tickets"."status"='consulting';--> statement-breakpoint
ALTER TABLE "patients" ADD CONSTRAINT "patients_hospital_id_hospitals_id_fk" FOREIGN KEY ("hospital_id") REFERENCES "public"."hospitals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "queue" ADD CONSTRAINT "queue_doctor_id_doctors_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctors"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
