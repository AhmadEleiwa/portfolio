import { stdin as input, stdout as output } from "node:process";
import readline from "node:readline";
import bcrypt from "bcryptjs";

function promptPassword(promptText: string): Promise<string> {
  return new Promise((resolve) => {
    if (!input.isTTY) {
      let data = "";
      input.setEncoding("utf8");
      input.on("data", (chunk) => {
        data += chunk;
      });
      input.on("end", () => {
        resolve(data.trim());
      });
      return;
    }

    const rl = readline.createInterface({ input, output, terminal: true });
    const origWrite = output.write.bind(output);
    let muted = false;

    const customWrite = (
      chunk: string | Uint8Array,
      encoding?: BufferEncoding | ((err?: Error | null) => void),
      cb?: (err?: Error | null) => void
    ): boolean => {
      if (muted) return true;
      if (typeof encoding === "function") {
        return origWrite(chunk, encoding);
      }
      return origWrite(chunk, encoding, cb);
    };

    output.write = customWrite as typeof output.write;
    rl.question(promptText, (answer) => {
      muted = false;
      output.write = origWrite;
      output.write("\n");
      rl.close();
      resolve(answer);
    });
    muted = true;
  });
}

async function main() {
  const password = await promptPassword("Enter admin password: ");
  if (password.length < 8) {
    console.error("Error: Password must be at least 8 characters long.");
    process.exit(1);
  }

  const hash = await bcrypt.hash(password, 12);
  const envLocalEscaped = hash.replace(/\$/g, "\\$");
  console.log("\nVercel Project Settings (raw bcrypt hash):");
  console.log(hash);
  console.log("\nFor .env.local (Next.js expands $, so escape $ as \\$):");
  console.log(`ADMIN_PASSWORD_HASH=${envLocalEscaped}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
