CREATE TABLE "doctor_assignments" (
	"hospital_id" integer NOT NULL,
	"doctor_user_id" integer NOT NULL,
	"department_id" integer NOT NULL,
	"member_role" text GENERATED ALWAYS AS ('doctor'::text) STORED,
	"default_fee_paise" integer NOT NULL,
	"default_room" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "doctor_assignment_pk" PRIMARY KEY("hospital_id","doctor_user_id","department_id"),
	CONSTRAINT "assignment_defaults" CHECK ("doctor_assignments"."default_fee_paise">=0 AND btrim("doctor_assignments"."default_room")<>'')
);
--> statement-breakpoint
CREATE TABLE "platform_admins" (
	"user_id" integer PRIMARY KEY NOT NULL,
	"granted_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "hospital_members" ADD CONSTRAINT "membership_role" UNIQUE("hospital_id","user_id","role");
--> statement-breakpoint
ALTER TABLE "op_tickets" ADD CONSTRAINT "ticket_hospital_id" UNIQUE("hospital_id","id");
--> statement-breakpoint
ALTER TABLE "queue_events" ADD COLUMN "hospital_id" integer;
--> statement-breakpoint
-- Existing notifications and events inherit the hospital of their original ticket.
UPDATE "queue_events" AS history
SET hospital_id = ticket.hospital_id
FROM op_tickets AS ticket
WHERE history.ticket_id = ticket.id;
--> statement-breakpoint
ALTER TABLE "queue_events" ALTER COLUMN "hospital_id" SET NOT NULL;
--> statement-breakpoint
ALTER TABLE "queue_events" ADD COLUMN "actor_user_id" integer;
--> statement-breakpoint
ALTER TABLE "sms_notifications" ADD COLUMN "hospital_id" integer;
--> statement-breakpoint
-- Existing notifications and events inherit the hospital of their original ticket.
UPDATE "sms_notifications" AS history
SET hospital_id = ticket.hospital_id
FROM op_tickets AS ticket
WHERE history.ticket_id = ticket.id;
--> statement-breakpoint
ALTER TABLE "sms_notifications" ALTER COLUMN "hospital_id" SET NOT NULL;
--> statement-breakpoint
ALTER TABLE "sms_notifications" ADD COLUMN "attempts" integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
ALTER TABLE "sms_notifications" ADD COLUMN "sent_at" timestamp with time zone;
--> statement-breakpoint
ALTER TABLE "op_tickets" ADD COLUMN "registrar_role" text GENERATED ALWAYS AS ('hospital_admin'::text) STORED;
--> statement-breakpoint
ALTER TABLE "doctor_assignments" ADD CONSTRAINT "doctor_assignments_doctor_user_id_doctors_user_id_fk" FOREIGN KEY ("doctor_user_id") REFERENCES "public"."doctors"("user_id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "doctor_assignments" ADD CONSTRAINT "assignment_doctor_membership" FOREIGN KEY ("hospital_id","doctor_user_id","member_role") REFERENCES "public"."hospital_members"("hospital_id","user_id","role") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "doctor_assignments" ADD CONSTRAINT "assignment_department" FOREIGN KEY ("hospital_id","department_id") REFERENCES "public"."departments"("hospital_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "platform_admins" ADD CONSTRAINT "platform_admins_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "assignments_by_department" ON "doctor_assignments" USING btree ("hospital_id","department_id","active");
--> statement-breakpoint
-- Use the most recent session for each assignment. The profile and role
-- foreign keys reject inconsistent history instead of guessing a clinician.
INSERT INTO doctor_assignments
  (hospital_id, doctor_user_id, department_id, default_fee_paise, default_room)
SELECT DISTINCT ON (hospital_id, doctor_id, department_id)
  hospital_id, doctor_id, department_id, fee_paise, room
FROM op_sessions
ORDER BY hospital_id, doctor_id, department_id, day DESC, starts_at DESC, id DESC;
--> statement-breakpoint
ALTER TABLE "op_sessions" ADD CONSTRAINT "session_assignment" FOREIGN KEY ("hospital_id","doctor_id","department_id") REFERENCES "public"."doctor_assignments"("hospital_id","doctor_user_id","department_id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "queue_events" ADD CONSTRAINT "event_hospital_ticket" FOREIGN KEY ("hospital_id","ticket_id") REFERENCES "public"."op_tickets"("hospital_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "queue_events" ADD CONSTRAINT "event_staff_actor" FOREIGN KEY ("hospital_id","actor_user_id") REFERENCES "public"."hospital_members"("hospital_id","user_id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "sms_notifications" ADD CONSTRAINT "sms_hospital_ticket" FOREIGN KEY ("hospital_id","ticket_id") REFERENCES "public"."op_tickets"("hospital_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "op_tickets" ADD CONSTRAINT "ticket_reception_membership" FOREIGN KEY ("hospital_id","registered_by","registrar_role") REFERENCES "public"."hospital_members"("hospital_id","user_id","role") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "patients_phone_by_hospital" ON "patients" USING btree ("hospital_id","phone");
--> statement-breakpoint
CREATE INDEX "sessions_doctor_day" ON "op_sessions" USING btree ("hospital_id","doctor_id","day","starts_at");
--> statement-breakpoint
CREATE INDEX "ticket_history" ON "queue_events" USING btree ("hospital_id","ticket_id","created_at","id");
--> statement-breakpoint
CREATE INDEX "sms_dispatch" ON "sms_notifications" USING btree ("hospital_id","status","created_at");
--> statement-breakpoint
CREATE INDEX "patient_visits" ON "op_tickets" USING btree ("hospital_id","patient_id","created_at");
--> statement-breakpoint
CREATE INDEX "daily_op_tickets" ON "op_tickets" USING btree ("hospital_id","created_at");
--> statement-breakpoint
CREATE UNIQUE INDEX "waiting_position" ON "op_tickets" USING btree ("session_id","position") WHERE "op_tickets"."status"='waiting';
--> statement-breakpoint
CREATE UNIQUE INDEX "one_called_ticket" ON "op_tickets" USING btree ("session_id") WHERE "op_tickets"."status"='called';
--> statement-breakpoint
ALTER TABLE "op_sessions" ADD CONSTRAINT "session_room_and_prefix" CHECK (btrim("op_sessions"."room")<>'' AND btrim("op_sessions"."prefix")<>'');
--> statement-breakpoint
ALTER TABLE "sms_notifications" ADD CONSTRAINT "sms_delivery" CHECK ("sms_notifications"."attempts">=0 AND "sms_notifications"."status" IN ('pending','sending','sent','delivered','failed','cancelled'));
