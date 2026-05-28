import { db } from "../src/db";
import { users } from "../src/db/schema";
import { hashPassword } from "../src/lib/passwords";

function getArg(name: string) {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

async function main() {
  const name = getArg("name");
  const email = getArg("email")?.toLowerCase();
  const password = getArg("password");
  const role = getArg("role") === "admin" ? "admin" : "member";
  const canHost = process.argv.includes("--host");

  if (!name || !email || !password) {
    console.error(
      "Usage: npm run user:create -- --name \"Jane Doe\" --email jane@example.com --password secret123 [--role admin] [--host]",
    );
    process.exit(1);
  }

  const passwordHash = await hashPassword(password);

  await db.insert(users).values({
    name,
    email,
    passwordHash,
    role,
    canHost,
    forcePasswordChange: true,
  });

  console.log(`Created ${role} user ${email}${canHost ? " (host-enabled)" : ""}`);
  console.log("The user will be required to change their password on first login.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
