import { db } from "./db";
import { patient, test } from "./schema";

async function seed() {
  // seeding the first patient

  (await db.delete(test),
    await db.delete(patient),
    await db.insert(patient).values([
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
    ]),
    await db.insert(test).values({
      testName: "CBC W/PC",
      department: "Hematology",
      price: "200.00",
    }));
}

seed()
  .then(() => {
    console.log("Seeder completed successfully");
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
