import { randomBytes } from "crypto";
import { person } from "../db/schema";
import { argon2id, argon2Verify } from "hash-wasm";
import { db } from "@/lib/db/db";
import { eq } from "drizzle-orm";

type PersonRow = typeof person.$inferSelect;

export type PublicPerson = Omit<PersonRow, "passwordHash">;

export type CreateUserInput = {
  username: PersonRow["username"];
  emailAddress: PersonRow["emailAddress"];
  password: string;
  role: PersonRow["role"];
  licenseNo?: PersonRow["licenseNo"];
  position?: PersonRow["position"];
};

export async function createUser(input: CreateUserInput): Promise<number> {
  const passwordHash = await argon2id({
    password: input.password,
    salt: randomBytes(16),
    iterations: 2,
    parallelism: 1,
    memorySize: 19 * 1024,
    hashLength: 32,
    outputType: "encoded",
  });

  const [createdUser] = await db
    .insert(person)
    .values({
      username: input.username.trim(),
      emailAddress: input.emailAddress.trim().toLowerCase(),
      passwordHash: passwordHash,
      role: input.role,
      licenseNo: input.licenseNo ?? null,
      position: input.position ?? null,
      isActive: true,
    })
    .returning({ id: person.id });

  return createdUser.id;
}

export async function verifyPassword(
  emailAddress: string,
  password: string,
): Promise<PublicPerson | null> {
  const users = await db
    .select()
    .from(person)
    .where(eq(person.emailAddress, emailAddress.trim().toLowerCase()))
    .limit(1);

  const user = users[0];

  if (!user) return null;
  if (user.isActive === false) return null;

  const isPasswordCorrect = await argon2Verify({
    password: password,
    hash: user.passwordHash,
  });

  if (!isPasswordCorrect) return null;

  return {
    id: user.id,
    username: user.username,
    emailAddress: user.emailAddress,
    role: user.role,
    licenseNo: user.licenseNo,
    position: user.position,
    isActive: user.isActive,
  };
}
