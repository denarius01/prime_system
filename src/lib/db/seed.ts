import { eq } from "drizzle-orm";
import { db } from "./db";
import { patient, test } from "./schema";
import { person } from "./schema";
import { createUser } from "../auth/user";

const TEST_USER_EMAIL = "manuelmarkangelo22@gmail.com";


async function seedPatient() {
  const isPatientExist = await db
    .select({ id: patient.id })
    .from(patient)
    .limit(1);

  if (isPatientExist.length > 0) {
    console.log("Patient already exists");
    return;
  }

  await db
    .insert(patient)
    .values([
      {
        firstName: "Mark Angelo",
        middleName: "Mariano",
        lastName: "Manuel",
        birthday: "2001-08-22",
        sex: "male",
        age: 25,
        phoneNumber: "09763606002",
        houseNumber: "140",
        street: "Purok 4 National Highway",
        barangay: "Mabini",
        city: "Santiago City",
        province: "Isabela",
      },
    ])
    .returning();
}

async function seedTest() {
  const isTestExist = await db
    .select({ testName: test.testName })
    .from(test)
    .limit(1);

  if (isTestExist.length > 0) {
    console.log("1 test exists");
    return;
  }

  await db
    .insert(test)
    .values({
      testName: "CBC W/PC",
      department: "Hematology",
      price: "200.00",
    })
    .returning();
}

async function seedUser() {

  const existing = await db
    .select({ id: person.id })
    .from(person)
    .where(eq(person.emailAddress, TEST_USER_EMAIL))
    .limit(1);

  if (existing.length > 0) {
    console.log("User already exists");
    return;
  }

  await createUser({
    username: "DEV",
    emailAddress: TEST_USER_EMAIL,
    password: "mark22",
    role: "admin",
    position: "Billing Officer",
  });

  console.log("User created successfully")
}


async function seed() {
  await seedPatient();
  await seedTest();
  await seedUser();
}

seed()
  .then(() => {
    console.log("Seeder completed successfully");
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
