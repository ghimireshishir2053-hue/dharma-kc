// Manage admin portal accounts. Run on the server, from the app folder:
//   npm run admin -- set <username>      create an account or change its password
//   npm run admin -- remove <username>
//   npm run admin -- list
import { PrismaClient } from "@prisma/client";
import { hashPassword, MAX_PASSWORD, MIN_PASSWORD } from "../lib/admin/password";

const prisma = new PrismaClient({ errorFormat: "minimal" });

function askHidden(question: string): Promise<string> {
  const { stdin, stdout } = process;
  if (!stdin.isTTY) throw new Error("Run this in an interactive terminal (ssh -t).");
  stdin.setRawMode(true); // before the prompt, so nothing typed is ever echoed
  stdout.write(question);
  stdin.setEncoding("utf8");
  stdin.resume();
  return new Promise((resolve) => {
    let value = "";
    const onData = (chunk: string) => {
      for (const c of chunk) {
        if (c === "\u0003") process.exit(130);
        if (c === "\r" || c === "\n") {
          stdin.off("data", onData);
          stdin.setRawMode(false);
          stdin.pause();
          stdout.write("\n");
          return resolve(value);
        }
        value = c === "\u007f" ? value.slice(0, -1) : value + c;
      }
    };
    stdin.on("data", onData);
  });
}

async function main() {
  const [cmd, username] = process.argv.slice(2);
  if (cmd === "list") {
    for (const u of await prisma.adminUser.findMany({ orderBy: { username: "asc" } })) console.log(u.username);
    return;
  }
  if (!username || !/^[\w.-]{3,40}$/.test(username)) throw new Error("Usage: set|remove <username> (3-40 letters, digits, . _ -)");
  if (cmd === "remove") {
    await prisma.adminUser.delete({ where: { username } });
    console.log(`Removed ${username}.`);
    return;
  }
  if (cmd !== "set") throw new Error("Usage: set|remove <username>, or list");
  const password = await askHidden(`New password for ${username} (at least ${MIN_PASSWORD} characters): `);
  if (password.length < MIN_PASSWORD || password.length > MAX_PASSWORD) throw new Error(`Use ${MIN_PASSWORD} to ${MAX_PASSWORD} characters.`);
  if (password !== (await askHidden("Type it again: "))) throw new Error("The passwords don't match.");
  const passwordHash = await hashPassword(password);
  const user = await prisma.adminUser.upsert({ where: { username }, create: { username, passwordHash }, update: { passwordHash } });
  await prisma.adminSession.deleteMany({ where: { userId: user.id } });
  console.log(`Saved. ${username} can now sign in at /admin.`);
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
