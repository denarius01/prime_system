import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  date,
  foreignKey,
  index,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  smallint,
  text,
  timestamp,
  unique,
  varchar,
} from "drizzle-orm/pg-core";

export const biologicalSexEnum = pgEnum("biological_sex", ["male", "female"]);
export const accessRoleEnum = pgEnum("access_role", [
  "admin",
  "staff",
  "owner",
]);
export const soaStatusEnum = pgEnum("soa_status", ["draft", "final"]);
export const verifiedByHigherAuthorityEnum = pgEnum(
  "verified_by_higher_authority",
  ["SHERYL L. RONAS"],
);

export const sourceOfPatient = pgTable("source_of_patient", {
  id: bigint("id", { mode: "number" })
    .generatedAlwaysAsIdentity()
    .primaryKey(),
  source_link: text("source").notNull(),
})

export const patient = pgTable(
  "patient",
  {
    id: bigint("id", { mode: "number" })
      .generatedAlwaysAsIdentity()
      .primaryKey(),
    firstName: text("first_name").notNull(),
    middleName: text("middle_name"),
    lastName: text("last_name").notNull(),
    suffix: varchar("suffix", { length: 7 }),
    birthday: date("birthday", { mode: "string" }),
    sex: biologicalSexEnum("sex").notNull(),
    age: smallint("age"),
    phoneNumber: varchar("phone_number", { length: 13 }),
    houseNumber: text("house_number"),
    street: text("street"),
    village: text("village"),
    barangay: text("barangay"),
    municipality: text("municipality"),
    city: text("city"),
    province: text("province"),
  },
  (table) => [
    check("patient_first_name_check", sql`btrim(${table.firstName}) != ''`),
    check("patient_last_name_check", sql`btrim(${table.lastName}) != ''`),
    index("idx_patient_name").on(
      sql`lower(last_name) text_pattern_ops`,
      sql`lower(first_name) text_pattern_ops`,
    ),
  ],
);

export const person = pgTable(
  "person",
  {
    id: bigint("id", { mode: "number" })
      .generatedAlwaysAsIdentity()
      .primaryKey(),
    username: text("username").notNull(),
    emailAddress: text("email_address").notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    role: accessRoleEnum("role").notNull(),
    licenseNo: text("license_no"),
    position: text("position"),
    isActive: boolean("is_active").default(true),
  },
  (table) => [
    check("person_username_check", sql`btrim(${table.username}) != ''`),
    check(
      "person_email_address_check",
      sql.raw("email_address ~* '^\\S+@\\S+\\.\\S+$'"),
    ),
  ],
);

export const statementOfAccount = pgTable(
  "statement_of_account",
  {
    id: bigint("id", { mode: "number" })
      .generatedAlwaysAsIdentity()
      .primaryKey(),
    patientId: bigint("patient_id", { mode: "number" }),
    category: text("category").notNull(),
    age: text("age").notNull(),
    dateOfSoa: date("date_of_soa", { mode: "string" }).notNull(),
    status: soaStatusEnum("status").notNull().default("draft"),
  },
  (table) => [
    foreignKey({
      name: "fk_patient",
      columns: [table.patientId],
      foreignColumns: [patient.id],
    }).onDelete("set null"),
    index("idx_dos_category").on(table.dateOfSoa, table.category),
  ],
);

export const medicalResultFormTemplate = pgTable(
  "medical_result_form_template",
  {
    id: bigint("id", { mode: "number" })
      .generatedAlwaysAsIdentity()
      .primaryKey(),
    formName: text("form_name"),
    formDetails: jsonb("form_details")
      .notNull()
      .default(sql`'{}'::jsonb`),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
);

export const test = pgTable(
  "test",
  {
    id: bigint("id", { mode: "number" })
      .generatedAlwaysAsIdentity()
      .primaryKey(),
    medicalResultFormTemplateId: bigint("medical_result_form_template_id", {
      mode: "number",
    }),
    testName: text("test_name").notNull(),
    department: text("department"),
    price: numeric("price", { precision: 10, scale: 2 }),
  },
  (table) => [
    foreignKey({
      name: "fk_medical_template",
      columns: [table.medicalResultFormTemplateId],
      foreignColumns: [medicalResultFormTemplate.id],
    }).onDelete("set null"),
  ],
);

export const patientTest = pgTable(
  "patient_test",
  {
    id: bigint("id", { mode: "number" })
      .generatedAlwaysAsIdentity()
      .primaryKey(),
    soaId: bigint("soa_id", { mode: "number" }).notNull(),
    testId: bigint("test_id", { mode: "number" }).notNull(),
    price: numeric("price", { precision: 10, scale: 2 }),
  },
  (table) => [
    foreignKey({
      name: "fk_soa",
      columns: [table.soaId],
      foreignColumns: [statementOfAccount.id],
    }),
    foreignKey({
      name: "fk_test",
      columns: [table.testId],
      foreignColumns: [test.id],
    }),
    unique("unique_soa_test").on(table.soaId, table.testId),
  ],
);

export const medicalResultForm = pgTable(
  "medical_result_form",
  {
    id: bigint("id", { mode: "number" })
      .generatedAlwaysAsIdentity()
      .primaryKey(),
    soaId: bigint("soa_id", { mode: "number" }).notNull(),
    templateId: bigint("template_id", { mode: "number" }).notNull(),
    resultData: jsonb("result_data")
      .notNull()
      .default(sql`'{}'::jsonb`),
    performedById: bigint("performed_by_id", { mode: "number" }),
    validatedById: bigint("validated_by_id", { mode: "number" }),
    verifiedBy: verifiedByHigherAuthorityEnum("verified_by").notNull(),
    updatedById: bigint("updated_by_id", { mode: "number" }),
  },
  (table) => [
    foreignKey({
      name: "fk_soa",
      columns: [table.soaId],
      foreignColumns: [statementOfAccount.id],
    }),
    foreignKey({
      name: "fk_template",
      columns: [table.templateId],
      foreignColumns: [medicalResultFormTemplate.id],
    }),
    foreignKey({
      name: "fk_performed_by_person",
      columns: [table.performedById],
      foreignColumns: [person.id],
    }),
    foreignKey({
      name: "fk_validated_by_person",
      columns: [table.validatedById],
      foreignColumns: [person.id],
    }),
    foreignKey({
      name: "fk_updated_by_person",
      columns: [table.updatedById],
      foreignColumns: [person.id],
    }),
    unique("unique_soa_template").on(table.soaId, table.templateId),
  ],
);
