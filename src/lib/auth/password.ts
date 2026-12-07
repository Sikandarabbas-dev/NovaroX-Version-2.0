import "server-only";
import { hash, verify } from "@node-rs/argon2";

// argon2id with the library defaults (m = 19 MiB, t = 2, p = 1), which meet OWASP's current
// minimum. Parameters are stored in the PHC string, so they can be raised later without
// invalidating existing hashes.
export function hashPassword(password: string): Promise<string> {
  return hash(password);
}

export async function verifyPassword(passwordHash: string, password: string): Promise<boolean> {
  try {
    return await verify(passwordHash, password);
  } catch {
    return false;
  }
}

// Verified against when the username does not exist, so an unknown username costs the same
// time as a wrong password and response timing does not reveal which usernames exist.
let dummyHash: Promise<string> | undefined;
export async function burnPasswordCheck(password: string): Promise<void> {
  dummyHash ??= hash("not-a-real-password-just-for-timing");
  await verifyPassword(await dummyHash, password);
}
