CREATE TYPE "access_role" AS ENUM('admin', 'staff', 'owner');--> statement-breakpoint
CREATE TYPE "biological_sex" AS ENUM('male', 'female');--> statement-breakpoint
CREATE TYPE "soa_status" AS ENUM('draft', 'final');--> statement-breakpoint
CREATE TYPE "verified_by_higher_authority" AS ENUM('SHERYL L. RONAS');--> statement-breakpoint
CREATE TABLE "medical_result_form" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "medical_result_form_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"soa_id" bigint NOT NULL,
	"template_id" bigint NOT NULL,
	"result_data" jsonb DEFAULT '{}' NOT NULL,
	"performed_by_id" bigint,
	"validated_by_id" bigint,
	"verified_by" "verified_by_higher_authority" NOT NULL,
	"updated_by_id" bigint,
	CONSTRAINT "unique_soa_template" UNIQUE("soa_id","template_id")
);
--> statement-breakpoint
CREATE TABLE "medical_result_form_template" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "medical_result_form_template_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"form_name" text,
	"form_details" jsonb DEFAULT '{}' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "patient" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "patient_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"first_name" text NOT NULL,
	"middle_name" text,
	"last_name" text NOT NULL,
	"suffix" varchar(7),
	"birthday" date,
	"sex" "biological_sex" NOT NULL,
	"age" smallint,
	"phone_number" varchar(13),
	"house_number" text,
	"street" text,
	"village" text,
	"barangay" text,
	"municipality" text,
	"city" text,
	"province" text,
	CONSTRAINT "patient_first_name_check" CHECK (btrim("first_name") != ''),
	CONSTRAINT "patient_last_name_check" CHECK (btrim("last_name") != '')
);
--> statement-breakpoint
CREATE TABLE "patient_test" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "patient_test_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"soa_id" bigint NOT NULL,
	"test_id" bigint NOT NULL,
	"price" numeric(10,2),
	CONSTRAINT "unique_soa_test" UNIQUE("soa_id","test_id")
);
--> statement-breakpoint
CREATE TABLE "person" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "person_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"username" text NOT NULL,
	"email_address" text NOT NULL UNIQUE,
	"password_hash" text NOT NULL,
	"role" "access_role" NOT NULL,
	"license_no" text,
	"position" text,
	"is_active" boolean,
	CONSTRAINT "person_username_check" CHECK (btrim("username") != ''),
	CONSTRAINT "person_email_address_check" CHECK (email_address ~* '^\S+@\S+\.\S+$')
);
--> statement-breakpoint
CREATE TABLE "statement_of_account" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "statement_of_account_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"patient_id" bigint NOT NULL,
	"category" text NOT NULL,
	"age" text NOT NULL,
	"date_of_soa" date NOT NULL,
	"status" "soa_status" DEFAULT 'draft'::"soa_status" NOT NULL
);
--> statement-breakpoint
CREATE TABLE "test" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "test_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"medical_result_form_template_id" bigint,
	"test_name" text NOT NULL,
	"department" text,
	"price" numeric(10,2)
);
--> statement-breakpoint
CREATE INDEX "idx_patient_name" ON "patient" (lower(last_name) text_pattern_ops,lower(first_name) text_pattern_ops);--> statement-breakpoint
CREATE INDEX "idx_dos_category" ON "statement_of_account" ("date_of_soa","category");--> statement-breakpoint
ALTER TABLE "medical_result_form" ADD CONSTRAINT "fk_soa" FOREIGN KEY ("soa_id") REFERENCES "statement_of_account"("id");--> statement-breakpoint
ALTER TABLE "medical_result_form" ADD CONSTRAINT "fk_template" FOREIGN KEY ("template_id") REFERENCES "medical_result_form_template"("id");--> statement-breakpoint
ALTER TABLE "medical_result_form" ADD CONSTRAINT "fk_performed_by_person" FOREIGN KEY ("performed_by_id") REFERENCES "person"("id");--> statement-breakpoint
ALTER TABLE "medical_result_form" ADD CONSTRAINT "fk_validated_by_person" FOREIGN KEY ("validated_by_id") REFERENCES "person"("id");--> statement-breakpoint
ALTER TABLE "medical_result_form" ADD CONSTRAINT "fk_updated_by_person" FOREIGN KEY ("updated_by_id") REFERENCES "person"("id");--> statement-breakpoint
ALTER TABLE "patient_test" ADD CONSTRAINT "fk_soa" FOREIGN KEY ("soa_id") REFERENCES "statement_of_account"("id");--> statement-breakpoint
ALTER TABLE "patient_test" ADD CONSTRAINT "fk_test" FOREIGN KEY ("test_id") REFERENCES "test"("id");--> statement-breakpoint
ALTER TABLE "statement_of_account" ADD CONSTRAINT "fk_patient" FOREIGN KEY ("patient_id") REFERENCES "patient"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "test" ADD CONSTRAINT "fk_medical_template" FOREIGN KEY ("medical_result_form_template_id") REFERENCES "medical_result_form_template"("id") ON DELETE SET NULL;